/**
 * Membuat komentar media (FR-W4) — dipakai route /api/portal/comments (klien) dan
 * /api/admin/comments (tim). Tanpa notifikasi eksternal (PRD Bagian 18).
 */
import { COMMENT_MAX, toPublicComment, type MediaComment } from "@/lib/comments";
import type { ClientProject } from "@/lib/portal-types";
import { ROLE_LABEL } from "@/lib/roles";

import { adminEnabled, getCurrentAdmin, getPortalSession } from "./admin-auth";
import { logActivity } from "./activity-store";
import { getCommentStore, type NewComment } from "./comments-store";
import { getContentStores } from "./content-store";
import { checkUpload, sameOrigin } from "./file-check";
import { getClientProjectStore } from "./portal-store";
import { clientIp, RateLimiter } from "./rate-limit";

const json = (body: unknown, status = 200) => Response.json(body, { status });

function limiter() {
  const g = globalThis as { __nbCommentLimiter?: RateLimiter };
  g.__nbCommentLimiter ??= new RateLimiter(20, 10 * 60 * 1000); // 20 komentar / 10 menit / IP
  return g.__nbCommentLimiter;
}

type Actor =
  | { kind: "klien"; project: ClientProject }
  | {
      kind: "tim";
      project: ClientProject;
      me: NonNullable<Awaited<ReturnType<typeof getCurrentAdmin>>>;
    };

/** Tentukan siapa yang berkomentar & di proyek mana; Response bila ditolak. */
async function resolveActor(mode: "klien" | "tim", form: FormData): Promise<Actor | Response> {
  if (!adminEnabled()) return json({ error: "Tidak ditemukan" }, 404);
  const projects = getClientProjectStore();
  if (mode === "klien") {
    // Proyek SELALU dari sesi portal — klien tidak bisa memilih proyek lain (FR-C3/C5).
    const projectId = (await getPortalSession()).data.projectId;
    const project = projectId ? await projects.get(projectId) : undefined;
    if (!project || !project.aktif) return json({ error: "Tidak diizinkan" }, 403);
    return { kind: "klien", project };
  }
  // Tim: hanya jabatan yang boleh mengubah proyek berjalan (bukan lihat/termin saja).
  const me = await getCurrentAdmin();
  if (!me) return json({ error: "Tidak diizinkan" }, 401);
  const { can } = await import("@/lib/roles");
  if (!can(me.role, "proyek", "ubah")) return json({ error: "Tidak diizinkan" }, 403);
  const project = await projects.get(String(form.get("projectId") ?? ""));
  if (!project) return json({ error: "Proyek tidak ditemukan" }, 404);
  return { kind: "tim", project, me };
}

export async function handleCommentPost(request: Request, mode: "klien" | "tim") {
  if (!sameOrigin(request)) return json({ error: "Origin tidak valid" }, 403);
  const form = await request.formData().catch(() => null);
  if (!form) return json({ error: "Data tidak valid" }, 400);

  const actor = await resolveActor(mode, form);
  if (actor instanceof Response) return actor;
  const { project } = actor;

  if (mode === "klien" && limiter().hit(clientIp())) {
    return json({ error: "Terlalu banyak komentar. Coba lagi beberapa menit lagi." }, 429);
  }

  // Media harus milik proyek ini.
  const mediaId = String(form.get("mediaId") ?? "");
  const media = project.galeri.find((g) => g.id === mediaId);
  if (!media) return json({ error: "Tidak diizinkan" }, 403);

  const isi = String(form.get("isi") ?? "").trim();
  const file = form.get("file");
  const hasFile = file instanceof File && file.size > 0;
  if (!isi && !hasFile) return json({ error: "Tulis komentar atau lampirkan file." }, 400);
  if (isi.length > COMMENT_MAX)
    return json({ error: `Komentar maksimal ${COMMENT_MAX} karakter.` }, 400);

  // Balasan: menempel ke komentar akar di media yang sama.
  const store = getCommentStore();
  let parentId = String(form.get("parentId") ?? "");
  if (parentId) {
    const parent = await store.get(parentId);
    if (!parent || parent.projectId !== project.id || parent.mediaId !== mediaId)
      return json({ error: "Thread tidak ditemukan" }, 404);
    parentId = parent.parentId || parent.id;
  }

  let lampiran: MediaComment["lampiran"] = null;
  if (hasFile) {
    const checked = await checkUpload(
      file,
      ["image", "pdf"],
      "Lampiran harus JPG, PNG, WebP, atau PDF",
    );
    if (!checked.ok) return json({ error: checked.error }, checked.status);
    const id = await getContentStores().privateMedia.put(checked.bytes, checked.mime);
    lampiran = { id, nama: file.name.slice(0, 200) || "lampiran", mime: checked.mime };
  }

  const input: NewComment =
    actor.kind === "klien"
      ? {
          projectId: project.id,
          mediaId,
          parentId,
          penulis: "klien",
          penulisNama: project.namaKlien,
          penulisRole: "klien",
          penulisUsername: "",
          isi,
          lampiran,
        }
      : {
          projectId: project.id,
          mediaId,
          parentId,
          penulis: "tim",
          penulisNama: actor.me.nama,
          penulisRole: actor.me.role,
          penulisUsername: actor.me.username,
          isi,
          lampiran,
        };
  const comment = await store.create(input);

  // Log aktivitas (FR-W8).
  const label = media.nama || (media.jenis === "video" ? "video" : "foto");
  const kutip = isi ? `: "${isi.length > 120 ? `${isi.slice(0, 117)}…` : isi}"` : "";
  const siapa = actor.kind === "klien" ? "Klien" : (ROLE_LABEL[actor.me.role] ?? actor.me.role);
  await logActivity(
    actor.kind === "klien"
      ? { nama: project.namaKlien, username: "klien", role: "klien" }
      : actor.me,
    project,
    [
      {
        aksi: "komentar",
        ringkasan: `${siapa} ${parentId ? "membalas komentar" : "berkomentar"} pada ${label}${kutip}${lampiran ? " (dengan lampiran)" : ""}.`,
      },
    ],
  );

  return json({ comment: actor.kind === "klien" ? toPublicComment(comment) : comment }, 201);
}
