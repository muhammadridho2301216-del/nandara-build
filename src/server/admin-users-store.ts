/**
 * Penyimpanan akun admin (FR-A11).
 * - Appwrite: tabel admin_users (username unik, nama, role, passwordHash, aktif, sessionVersion).
 * - Fallback lokal: DATA_DIR/admin-users.json.
 * Password hanya disimpan sebagai hash scrypt (lihat password.ts).
 */
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

import { Client, ID, Query, TablesDB } from "node-appwrite";

import type { AdminUser, Role } from "@/lib/roles";

import { appwriteConfigured, contentTables, env } from "./env";

/** Data lengkap di server — jangan pernah dikirim ke browser. */
export type StoredAdminUser = AdminUser & { passwordHash: string; sessionVersion: number };

export type NewAdminUser = Omit<StoredAdminUser, "id" | "createdAt" | "sessionVersion">;
export type AdminUserPatch = Partial<
  Pick<StoredAdminUser, "nama" | "role" | "aktif" | "passwordHash" | "sessionVersion">
>;

export interface AdminUserStore {
  list(): Promise<StoredAdminUser[]>;
  get(id: string): Promise<StoredAdminUser | undefined>;
  findByUsername(username: string): Promise<StoredAdminUser | undefined>;
  create(input: NewAdminUser): Promise<StoredAdminUser>;
  update(id: string, patch: AdminUserPatch): Promise<StoredAdminUser>;
}

export class UsernameTakenError extends Error {
  constructor() {
    super("Nama pengguna sudah dipakai");
  }
}

export function toPublicUser(u: StoredAdminUser): AdminUser {
  return {
    id: u.id,
    createdAt: u.createdAt,
    username: u.username,
    nama: u.nama,
    role: u.role,
    aktif: u.aktif,
  };
}

const byCreated = (a: StoredAdminUser, b: StoredAdminUser) =>
  a.createdAt.localeCompare(b.createdAt);

/* ───────────── Appwrite ───────────── */
function appwriteStore(): AdminUserStore {
  const db = new TablesDB(
    new Client()
      .setEndpoint(env.appwrite.endpoint)
      .setProject(env.appwrite.projectId)
      .setKey(env.appwrite.apiKey),
  );
  const dbId = env.appwrite.databaseId;
  const table = contentTables.adminUsers;
  const fromRow = (r: Record<string, unknown>): StoredAdminUser => ({
    id: String(r["$id"]),
    createdAt: String(r["$createdAt"] ?? ""),
    username: String(r["username"] ?? ""),
    nama: String(r["nama"] ?? ""),
    role: String(r["role"] ?? "") as Role,
    aktif: Boolean(r["aktif"]),
    passwordHash: String(r["passwordHash"] ?? ""),
    sessionVersion: Number(r["sessionVersion"] ?? 0),
  });
  const row = (r: unknown) => fromRow(r as Record<string, unknown>);
  return {
    async list() {
      const res = await db.listRows(dbId, table, [Query.limit(500)]);
      return res.rows.map(row).sort(byCreated);
    },
    async get(id) {
      try {
        return row(await db.getRow(dbId, table, id));
      } catch {
        return undefined;
      }
    },
    async findByUsername(username) {
      const res = await db.listRows(dbId, table, [
        Query.equal("username", username),
        Query.limit(1),
      ]);
      return res.rows[0] ? row(res.rows[0]) : undefined;
    },
    async create(input) {
      try {
        return row(await db.createRow(dbId, table, ID.unique(), { ...input, sessionVersion: 0 }));
      } catch (e) {
        // Index unik username → 409.
        if ((e as { code?: number }).code === 409) throw new UsernameTakenError();
        throw e;
      }
    },
    async update(id, patch) {
      return row(await db.updateRow(dbId, table, id, patch));
    },
  };
}

/* ───────────── Lokal ───────────── */
function localStore(): AdminUserStore {
  const file = path.resolve(env.dataDir, "admin-users.json");
  let queue: Promise<unknown> = Promise.resolve();
  const lock = <T>(fn: () => Promise<T>) => {
    const next = queue.then(fn, fn);
    queue = next.catch(() => undefined);
    return next;
  };
  const readAll = async (): Promise<StoredAdminUser[]> => {
    try {
      return JSON.parse(await readFile(file, "utf8")) as StoredAdminUser[];
    } catch {
      return [];
    }
  };
  const writeAll = async (all: StoredAdminUser[]) => {
    await mkdir(path.dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    await writeFile(tmp, JSON.stringify(all, null, 2), "utf8");
    await rename(tmp, file);
  };
  return {
    list: async () => (await readAll()).sort(byCreated),
    get: async (id) => (await readAll()).find((u) => u.id === id),
    findByUsername: async (username) => (await readAll()).find((u) => u.username === username),
    create: (input) =>
      lock(async () => {
        const all = await readAll();
        if (all.some((u) => u.username === input.username)) throw new UsernameTakenError();
        const user: StoredAdminUser = {
          ...input,
          id: randomUUID(),
          createdAt: new Date().toISOString(),
          sessionVersion: 0,
        };
        all.push(user);
        await writeAll(all);
        return user;
      }),
    update: (id, patch) =>
      lock(async () => {
        const all = await readAll();
        const i = all.findIndex((u) => u.id === id);
        if (i === -1) throw new Error("Akun tidak ditemukan");
        all[i] = { ...all[i]!, ...patch };
        await writeAll(all);
        return all[i]!;
      }),
  };
}

let cache: AdminUserStore | undefined;
export function getAdminUserStore(): AdminUserStore {
  cache ??= appwriteConfigured() ? appwriteStore() : localStore();
  return cache;
}
