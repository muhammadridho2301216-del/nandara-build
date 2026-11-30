/**
 * Komentar per foto/video galeri (FR-W4). Aman dipakai di client maupun server.
 * Satu media bisa punya beberapa thread; balasan selalu menempel ke komentar akar thread.
 */
import type { SessionRole } from "./roles";

export const COMMENT_MAX = 2000;

export type CommentAuthor = "klien" | "tim";

export type CommentAttachment = { id: string; nama: string; mime: string };

export type MediaComment = {
  id: string;
  createdAt: string;
  projectId: string;
  mediaId: string;
  /** "" = komentar akar (awal thread); selain itu id komentar akar. */
  parentId: string;
  penulis: CommentAuthor;
  penulisNama: string;
  /** Jabatan untuk tim; "klien" untuk klien. */
  penulisRole: SessionRole | "klien";
  penulisUsername: string;
  isi: string;
  lampiran: CommentAttachment | null;
};

/** Yang dikirim ke klien di /pantau (tanpa username internal tim). */
export type PublicComment = Omit<MediaComment, "penulisUsername" | "projectId">;

export function toPublicComment(c: MediaComment): PublicComment {
  const { penulisUsername: _u, projectId: _p, ...rest } = c;
  return rest;
}

export type Thread<C extends { id: string; parentId: string; createdAt: string }> = {
  root: C;
  replies: C[];
};

/** Kelompokkan komentar satu media menjadi thread (urut waktu, lama → baru). */
export function threadsOf<
  C extends { id: string; parentId: string; createdAt: string; mediaId: string },
>(comments: C[], mediaId: string): Thread<C>[] {
  const mine = comments
    .filter((c) => c.mediaId === mediaId)
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
  return mine
    .filter((c) => !c.parentId)
    .map((root) => ({ root, replies: mine.filter((c) => c.parentId === root.id) }));
}

export function countByMedia(comments: { mediaId: string }[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const c of comments) out[c.mediaId] = (out[c.mediaId] ?? 0) + 1;
  return out;
}
