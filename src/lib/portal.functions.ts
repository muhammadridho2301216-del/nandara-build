/**
 * Server functions portal klien (/pantau) & pengelolaannya di /admin.
 * Modul server diimpor dinamis di dalam handler agar tidak ikut ke bundle browser.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import {
  clientProjectSchema,
  normalizeKode,
  type ClientProject,
  type PortalView,
} from "./portal-types";
import type { ActivityEntry } from "./activity";
import { toPublicComment, type MediaComment, type PublicComment } from "./comments";
import { can, type Access } from "./roles";

async function requireAccess(need: Access) {
  const { requireAccess } = await import("@/server/admin-auth");
  return requireAccess("proyek", need);
}

async function store() {
  const { getClientProjectStore } = await import("@/server/portal-store");
  return getClientProjectStore();
}

function toView(p: ClientProject): PortalView {
  // Data internal (PM, tim lapangan, izin tayang) tidak dikirim ke klien.
  const {
    waKlien: _wa,
    aktif: _aktif,
    kode: _kode,
    pmId: _pm,
    tim: _tim,
    izinTayang: _izin,
    ...rest
  } = p;
  return rest;
}

async function portalLimiter() {
  const { RateLimiter } = await import("@/server/rate-limit");
  const g = globalThis as { __nbPortalLimiter?: InstanceType<typeof RateLimiter> };
  g.__nbPortalLimiter ??= new RateLimiter(8, 15 * 60 * 1000); // 8 salah / 15 menit / IP
  return g.__nbPortalLimiter;
}

/* ───────────── Klien ───────────── */

export type PortalState =
  { status: "disabled" } | { status: "login" } | { status: "ok"; project: PortalView };

export const getPortalState = createServerFn({ method: "GET" }).handler(
  async (): Promise<PortalState> => {
    const { adminEnabled, getPortalSession } = await import("@/server/admin-auth");
    if (!adminEnabled()) return { status: "disabled" };
    const session = await getPortalSession();
    const id = session.data.projectId;
    if (!id) return { status: "login" };
    const project = await (await store()).get(id);
    if (!project || !project.aktif) {
      await session.clear();
      return { status: "login" };
    }
    return { status: "ok", project: toView(project) };
  },
);

export const portalLogin = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      kode: z.string().max(20),
      wa4: z.string().regex(/^\d{4}$/, "Masukkan 4 digit terakhir nomor WhatsApp"),
    }),
  )
  .handler(async ({ data }): Promise<{ ok: true } | { ok: false; error: string }> => {
    const { adminEnabled, getPortalSession } = await import("@/server/admin-auth");
    if (!adminEnabled()) return { ok: false, error: "Portal belum aktif." };
    const { clientIp } = await import("@/server/rate-limit");
    const ip = clientIp();
    const limiter = await portalLimiter();
    if (limiter.blocked(ip)) {
      return { ok: false, error: "Terlalu banyak percobaan. Coba lagi 15 menit lagi." };
    }
    await new Promise((r) => setTimeout(r, 300));
    const project = await (await store()).findByKode(normalizeKode(data.kode));
    if (!project || !project.aktif || !project.waKlien.endsWith(data.wa4)) {
      limiter.record(ip);
      return { ok: false, error: "Kode akses atau nomor WhatsApp tidak cocok." };
    }
    const session = await getPortalSession();
    await session.update({ projectId: project.id });
    return { ok: true };
  });

export const portalLogout = createServerFn({ method: "POST" }).handler(async () => {
  const { getPortalSession } = await import("@/server/admin-auth");
  await (await getPortalSession()).clear();
  return { ok: true };
});

/** Komentar media proyek milik klien yang sedang masuk (FR-W4). */
export const getPortalComments = createServerFn({ method: "GET" }).handler(
  async (): Promise<PublicComment[]> => {
    const { adminEnabled, getPortalSession } = await import("@/server/admin-auth");
    if (!adminEnabled()) return [];
    const projectId = (await getPortalSession()).data.projectId;
    const project = projectId ? await (await store()).get(projectId) : undefined;
    if (!project || !project.aktif) throw new Error("Tidak diizinkan");
    const { getCommentStore } = await import("@/server/comments-store");
    return (await getCommentStore().listByProject(project.id)).map(toPublicComment);
  },
);

/* ───────────── Admin ───────────── */

export const adminListClientProjects = createServerFn({ method: "GET" }).handler(
  async (): Promise<ClientProject[]> => {
    await requireAccess("lihat");
    return (await store()).list();
  },
);

export const adminSaveClientProject = createServerFn({ method: "POST" })
  .inputValidator(clientProjectSchema)
  .handler(async ({ data }): Promise<ClientProject> => {
    const me = await requireAccess("termin");
    const s = await store();
    const existing = data.id ? await s.get(data.id) : undefined;
    let saved: ClientProject;
    if (can(me.role, "proyek", "ubah")) {
      // Izin tayang hanya diubah dari workspace arsip — pertahankan nilai lama.
      saved = await s.save({ ...data, izinTayang: existing?.izinTayang ?? null });
    } else {
      // Peran Keuangan: hanya bagian termin & pembayaran proyek yang sudah ada yang disimpan.
      if (!existing) throw new Error("Tidak diizinkan");
      const { id: _id, kode: _kode, createdAt: _c, updatedAt: _u, progres: _p, ...rest } = existing;
      saved = await s.save({ ...rest, id: existing.id, termin: data.termin });
    }
    // Log aktivitas (FR-W8): bandingkan sebelum & sesudah.
    const { describeChanges } = await import("./activity");
    const { logActivity } = await import("@/server/activity-store");
    await logActivity(me, saved, describeChanges(existing, saved));
    return saved;
  });

export const adminDeleteClientProject = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string().min(1).max(64) }))
  .handler(async ({ data }) => {
    const me = await requireAccess("ubah");
    const s = await store();
    const project = await s.get(data.id);
    await s.remove(data.id);
    if (project) {
      const { logActivity } = await import("@/server/activity-store");
      await logActivity(me, project, [
        { aksi: "hapus_proyek", ringkasan: `Proyek "${project.judul}" dihapus beserta filenya.` },
      ]);
    }
    if (project) {
      const { getContentStores } = await import("@/server/content-store");
      const { projectFileIds } = await import("./portal-types");
      const { getCommentStore } = await import("@/server/comments-store");
      const media = getContentStores().privateMedia;
      // Komentar & lampirannya ikut dihapus.
      const comments = await getCommentStore().removeByProject(project.id);
      const ids = [
        ...projectFileIds(project),
        ...comments.flatMap((c) => (c.lampiran ? [c.lampiran.id] : [])),
      ];
      await Promise.all(ids.map((id) => media.remove(id)));
    }
    return { ok: true };
  });

export const adminDeletePrivateFile = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string().regex(/^[A-Za-z0-9._-]{1,64}$/) }))
  .handler(async ({ data }) => {
    await requireAccess("ubah");
    const { getContentStores } = await import("@/server/content-store");
    await getContentStores().privateMedia.remove(data.id);
    return { ok: true };
  });

export const adminRegenerateKode = createServerFn({ method: "POST" })
  .inputValidator(z.object({ id: z.string().min(1).max(64) }))
  .handler(async ({ data }): Promise<ClientProject> => {
    const me = await requireAccess("ubah");
    const updated = await (await store()).regenerateKode(data.id);
    const { logActivity } = await import("@/server/activity-store");
    await logActivity(me, updated, [
      { aksi: "ganti_kode", ringkasan: "Kode akses portal diganti; kode lama tidak berlaku." },
    ]);
    return updated;
  });

/** Log aktivitas satu proyek (internal; tidak pernah dikirim ke portal klien). */
export const adminListActivity = createServerFn({ method: "GET" })
  .inputValidator(z.object({ projectId: z.string().min(1).max(64) }))
  .handler(async ({ data }): Promise<ActivityEntry[]> => {
    await requireAccess("lihat");
    const { getActivityStore } = await import("@/server/activity-store");
    return getActivityStore().listByProject(data.projectId);
  });

/** Semua komentar media satu proyek, untuk tim di admin (FR-W4). */
export const adminListComments = createServerFn({ method: "GET" })
  .inputValidator(z.object({ projectId: z.string().min(1).max(64) }))
  .handler(async ({ data }): Promise<MediaComment[]> => {
    await requireAccess("lihat");
    const { getCommentStore } = await import("@/server/comments-store");
    return getCommentStore().listByProject(data.projectId);
  });

/** Akun Project Manager aktif untuk dipilih sebagai penanggung jawab proyek (FR-W9). */
export const adminListPMs = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ id: string; nama: string }[]> => {
    await requireAccess("lihat");
    const { getAdminUserStore } = await import("@/server/admin-users-store");
    return (await getAdminUserStore().list())
      .filter((u) => u.role === "pm" && u.aktif)
      .map((u) => ({ id: u.id, nama: u.nama }));
  },
);
