/**
 * Penyimpanan komentar media (FR-W4).
 * - Appwrite: tabel media_comments (index projectId).
 * - Fallback lokal: DATA_DIR/media-comments.json.
 */
import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

import { Client, ID, Query, TablesDB } from "node-appwrite";

import type { MediaComment } from "@/lib/comments";

import { appwriteConfigured, contentTables, env } from "./env";

export type NewComment = Omit<MediaComment, "id" | "createdAt">;

export interface CommentStore {
  listByProject(projectId: string): Promise<MediaComment[]>;
  get(id: string): Promise<MediaComment | undefined>;
  create(input: NewComment): Promise<MediaComment>;
  /** Komentar pemilik lampiran (untuk cek izin unduh). */
  findByAttachment(fileId: string): Promise<MediaComment | undefined>;
  removeByProject(projectId: string): Promise<MediaComment[]>;
}

type Row = Record<string, unknown>;

function fromRow(r: Row): MediaComment {
  const lampiranId = String(r["lampiranId"] ?? "");
  return {
    id: String(r["$id"]),
    createdAt: String(r["$createdAt"] ?? ""),
    projectId: String(r["projectId"] ?? ""),
    mediaId: String(r["mediaId"] ?? ""),
    parentId: String(r["parentId"] ?? ""),
    penulis: r["penulis"] === "tim" ? "tim" : "klien",
    penulisNama: String(r["penulisNama"] ?? ""),
    penulisRole: String(r["penulisRole"] ?? "klien") as MediaComment["penulisRole"],
    penulisUsername: String(r["penulisUsername"] ?? ""),
    isi: String(r["isi"] ?? ""),
    lampiran: lampiranId
      ? {
          id: lampiranId,
          nama: String(r["lampiranNama"] ?? ""),
          mime: String(r["lampiranMime"] ?? ""),
        }
      : null,
  };
}

function toRow(c: NewComment): Row {
  const { lampiran, ...rest } = c;
  return {
    ...rest,
    lampiranId: lampiran?.id ?? "",
    lampiranNama: lampiran?.nama ?? "",
    lampiranMime: lampiran?.mime ?? "",
  };
}

function appwriteStore(): CommentStore {
  const db = new TablesDB(
    new Client()
      .setEndpoint(env.appwrite.endpoint)
      .setProject(env.appwrite.projectId)
      .setKey(env.appwrite.apiKey),
  );
  const dbId = env.appwrite.databaseId;
  const table = contentTables.mediaComments;
  const list = async (queries: string[]) =>
    (await db.listRows(dbId, table, [...queries, Query.limit(1000)])).rows.map((r) =>
      fromRow(r as unknown as Row),
    );
  return {
    listByProject: (projectId) =>
      list([Query.equal("projectId", projectId), Query.orderAsc("$createdAt")]),
    async get(id) {
      try {
        return fromRow((await db.getRow(dbId, table, id)) as unknown as Row);
      } catch {
        return undefined;
      }
    },
    async create(input) {
      return fromRow(
        (await db.createRow(dbId, table, ID.unique(), toRow(input))) as unknown as Row,
      );
    },
    async findByAttachment(fileId) {
      return (await list([Query.equal("lampiranId", fileId)]))[0];
    },
    async removeByProject(projectId) {
      const all = await list([Query.equal("projectId", projectId)]);
      for (const c of all) await db.deleteRow(dbId, table, c.id);
      return all;
    },
  };
}

function localStore(): CommentStore {
  const file = path.resolve(env.dataDir, "media-comments.json");
  let queue: Promise<unknown> = Promise.resolve();
  const lock = <T>(fn: () => Promise<T>) => {
    const next = queue.then(fn, fn);
    queue = next.catch(() => undefined);
    return next;
  };
  const readAll = async (): Promise<MediaComment[]> => {
    try {
      return JSON.parse(await readFile(file, "utf8")) as MediaComment[];
    } catch {
      return [];
    }
  };
  const writeAll = async (all: MediaComment[]) => {
    await mkdir(path.dirname(file), { recursive: true });
    const tmp = `${file}.${process.pid}.tmp`;
    await writeFile(tmp, JSON.stringify(all, null, 2), "utf8");
    await rename(tmp, file);
  };
  return {
    listByProject: async (projectId) =>
      (await readAll())
        .filter((c) => c.projectId === projectId)
        .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    get: async (id) => (await readAll()).find((c) => c.id === id),
    create: (input) =>
      lock(async () => {
        const all = await readAll();
        const c: MediaComment = { ...input, id: randomUUID(), createdAt: new Date().toISOString() };
        all.push(c);
        await writeAll(all);
        return c;
      }),
    findByAttachment: async (fileId) => (await readAll()).find((c) => c.lampiran?.id === fileId),
    removeByProject: (projectId) =>
      lock(async () => {
        const all = await readAll();
        const gone = all.filter((c) => c.projectId === projectId);
        await writeAll(all.filter((c) => c.projectId !== projectId));
        return gone;
      }),
  };
}

let cache: CommentStore | undefined;
export function getCommentStore(): CommentStore {
  cache ??= appwriteConfigured() ? appwriteStore() : localStore();
  return cache;
}
