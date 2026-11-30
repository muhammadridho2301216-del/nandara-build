/**
 * Penyimpanan log aktivitas proyek (FR-W8). Hanya ditambah, tidak pernah diubah.
 * - Appwrite: tabel activity_log (index projectId).
 * - Fallback lokal: DATA_DIR/activity-log.json.
 */
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

import { Client, ID, Query, TablesDB } from "node-appwrite";

import type { ActivityChange, ActivityEntry } from "@/lib/activity";
import type { AdminMe } from "@/lib/roles";

import { appwriteConfigured, contentTables, env } from "./env";

type NewEntry = Omit<ActivityEntry, "id" | "createdAt">;

interface ActivityStore {
  append(entries: NewEntry[]): Promise<void>;
  listByProject(projectId: string, limit?: number): Promise<ActivityEntry[]>;
  /** Aktivitas terbaru lintas proyek untuk feed workspace (FR-W13). */
  listRecent(aksi: ActivityEntry["aksi"][], limit: number): Promise<ActivityEntry[]>;
}

function fromRow(row: Record<string, unknown>): ActivityEntry {
  return {
    id: String(row["$id"]),
    createdAt: String(row["$createdAt"]),
    projectId: String(row["projectId"]),
    projectJudul: String(row["projectJudul"] ?? ""),
    aksi: row["aksi"] as ActivityEntry["aksi"],
    ringkasan: String(row["ringkasan"] ?? ""),
    actorNama: String(row["actorNama"] ?? ""),
    actorUsername: String(row["actorUsername"] ?? ""),
    actorRole: row["actorRole"] as ActivityEntry["actorRole"],
  };
}

function appwriteStore(): ActivityStore {
  const db = new TablesDB(
    new Client()
      .setEndpoint(env.appwrite.endpoint)
      .setProject(env.appwrite.projectId)
      .setKey(env.appwrite.apiKey),
  );
  const dbId = env.appwrite.databaseId;
  const table = contentTables.activityLog;
  return {
    async append(entries) {
      // Berurutan agar urutan waktu ($createdAt) sama dengan urutan perubahan.
      for (const e of entries) await db.createRow(dbId, table, ID.unique(), e);
    },
    async listRecent(aksi, limit) {
      const res = await db.listRows(dbId, table, [
        Query.equal("aksi", aksi),
        Query.orderDesc("$createdAt"),
        Query.limit(limit),
      ]);
      return res.rows.map((r) => fromRow(r as unknown as Record<string, unknown>));
    },
    async listByProject(projectId, limit = 200) {
      const res = await db.listRows(dbId, table, [
        Query.equal("projectId", projectId),
        Query.orderDesc("$createdAt"),
        Query.limit(limit),
      ]);
      return res.rows.map((r) => fromRow(r as unknown as Record<string, unknown>));
    },
  };
}

function localStore(): ActivityStore {
  const file = path.resolve(env.dataDir, "activity-log.json");
  let queue: Promise<unknown> = Promise.resolve();
  const lock = <T>(fn: () => Promise<T>) => {
    const next = queue.then(fn, fn);
    queue = next.catch(() => undefined);
    return next;
  };
  const readAll = async (): Promise<ActivityEntry[]> => {
    try {
      return JSON.parse(await readFile(file, "utf8")) as ActivityEntry[];
    } catch {
      return [];
    }
  };
  return {
    append: (entries) =>
      lock(async () => {
        const all = await readAll();
        const base = Date.now();
        entries.forEach((e, i) =>
          // +i ms agar urutan tetap stabil saat beberapa entri dibuat bersamaan.
          all.push({ ...e, id: randomUUID(), createdAt: new Date(base + i).toISOString() }),
        );
        await mkdir(path.dirname(file), { recursive: true });
        const tmp = `${file}.${process.pid}.tmp`;
        await writeFile(tmp, JSON.stringify(all, null, 2), "utf8");
        await rename(tmp, file);
      }),
    listRecent: async (aksi, limit) =>
      (await readAll())
        .filter((e) => aksi.includes(e.aksi))
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, limit),
    listByProject: async (projectId, limit = 200) =>
      (await readAll())
        .filter((e) => e.projectId === projectId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, limit),
  };
}

let cache: ActivityStore | undefined;
export function getActivityStore(): ActivityStore {
  cache ??= appwriteConfigured() ? appwriteStore() : localStore();
  return cache;
}

/**
 * Catat aktivitas. Gagal mencatat tidak boleh menggagalkan perubahan yang sudah tersimpan,
 * jadi kesalahan hanya ditulis ke log server.
 */
export async function logActivity(
  me: AdminMe | { nama: string; username: string; role: "klien" },
  project: { id: string; judul: string },
  changes: ActivityChange[],
): Promise<void> {
  if (changes.length === 0) return;
  try {
    await getActivityStore().append(
      changes.map((c) => ({
        projectId: project.id,
        projectJudul: project.judul.slice(0, 200),
        aksi: c.aksi,
        ringkasan: c.ringkasan,
        actorNama: me.nama.slice(0, 100),
        actorUsername: me.username.slice(0, 64),
        actorRole: me.role,
      })),
    );
  } catch (error) {
    console.error("Gagal mencatat log aktivitas", error);
  }
}
