/**
 * Server functions untuk lead & dashboard admin.
 * Modul server diimpor dinamis di dalam handler agar tidak ikut ke bundle browser.
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { LEAD_STATUSES, leadInputSchema, type Lead } from "./leads";
import { ROLE_ACCESS, type AccessMap, type AdminMe } from "./roles";

async function limiters() {
  const { RateLimiter } = await import("@/server/rate-limit");
  // Dibuat sekali per proses.
  type L = InstanceType<typeof RateLimiter>;
  type Limiters = { leadIp: L; leadGlobal: L; loginIp: L; loginGlobal: L };
  const g = globalThis as { __nbLimiters?: Limiters };
  g.__nbLimiters ??= {
    leadIp: new RateLimiter(5, 10 * 60 * 1000), // 5 lead / 10 menit / IP
    leadGlobal: new RateLimiter(60, 60 * 60 * 1000), // 60 lead / jam total
    loginIp: new RateLimiter(10, 15 * 60 * 1000), // 10 salah / 15 menit / IP
    loginGlobal: new RateLimiter(50, 15 * 60 * 1000), // 50 salah / 15 menit total
  };
  return g.__nbLimiters;
}

export const submitLead = createServerFn({ method: "POST" })
  .inputValidator(leadInputSchema)
  .handler(async ({ data }): Promise<{ ok: true; id: string } | { ok: false; error: string }> => {
    // Honeypot terisi → anggap sukses agar bot tidak tahu, tapi jangan disimpan.
    if (data.website) return { ok: true, id: "ignored" };

    const { clientIp } = await import("@/server/rate-limit");
    const lim = await limiters();
    if (lim.leadIp.hit(clientIp()) || lim.leadGlobal.hit("all")) {
      return {
        ok: false,
        error: "Terlalu banyak permintaan. Silakan coba lagi beberapa menit lagi.",
      };
    }

    const { getLeadStore } = await import("@/server/leads-store");
    try {
      const lead = await getLeadStore().create({
        nama: data.nama,
        wa: data.wa,
        kota: data.kota,
        jenis: data.jenis,
        tanggal: data.tanggal ?? "",
        waktu: data.waktu ?? "",
        catatan: data.catatan ?? "",
        halaman: data.halaman ?? "",
      });
      return { ok: true, id: lead.id };
    } catch (error) {
      console.error("Gagal menyimpan lead", error);
      return { ok: false, error: "Data gagal tersimpan. Silakan hubungi kami lewat WhatsApp." };
    }
  });

/* ───────────── Admin ───────────── */

export type AdminState =
  | { status: "disabled" }
  | { status: "login" }
  | {
      status: "ok";
      storage: "appwrite" | "lokal";
      leads: Lead[];
      me: AdminMe;
      access: AccessMap;
      /** Login akun bersama lama masih terbuka (dorong pembuatan akun pribadi). */
      legacyOpen: boolean;
    };

export const getAdminState = createServerFn({ method: "GET" }).handler(
  async (): Promise<AdminState> => {
    const { adminEnabled, getCurrentAdmin } = await import("@/server/admin-auth");
    if (!adminEnabled()) return { status: "disabled" };
    const me = await getCurrentAdmin();
    if (!me) return { status: "login" };
    const access = ROLE_ACCESS[me.role];
    const { getLeadStore } = await import("@/server/leads-store");
    const { env } = await import("@/server/env");
    const store = getLeadStore();
    return {
      status: "ok",
      storage: store.kind,
      // Data calon klien hanya dikirim ke peran yang berhak melihatnya.
      leads: access.leads ? await store.list() : [],
      me,
      access,
      legacyOpen: env.legacyLogin,
    };
  },
);

export const adminLogin = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({ username: z.string().max(64).optional(), password: z.string().max(200) }),
  )
  .handler(async ({ data }): Promise<{ ok: true } | { ok: false; error: string }> => {
    const { loginAdmin } = await import("@/server/admin-auth");
    const { clientIp } = await import("@/server/rate-limit");
    const lim = await limiters();
    const ip = clientIp();
    if (lim.loginIp.blocked(ip) || lim.loginGlobal.blocked("all")) {
      return { ok: false, error: "Terlalu banyak percobaan. Coba lagi 15 menit lagi." };
    }
    // Jeda kecil memperlambat tebakan kata sandi.
    await new Promise((r) => setTimeout(r, 400));
    const res = await loginAdmin(data.username ?? "", data.password);
    if (!res.ok) {
      lim.loginIp.record(ip);
      lim.loginGlobal.record("all");
      return res;
    }
    return { ok: true };
  });

export const adminLogout = createServerFn({ method: "POST" }).handler(async () => {
  const { getAdminSession } = await import("@/server/admin-auth");
  const session = await getAdminSession();
  await session.clear();
  return { ok: true };
});

export const adminUpdateLead = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      id: z.string().min(1).max(64),
      status: z.enum(LEAD_STATUSES).optional(),
      adminNote: z.string().max(2000).optional(),
    }),
  )
  .handler(async ({ data }): Promise<Lead> => {
    const { requireAccess } = await import("@/server/admin-auth");
    await requireAccess("leads", "ubah");
    const { getLeadStore } = await import("@/server/leads-store");
    const patch: { status?: Lead["status"]; adminNote?: string } = {};
    if (data.status) patch.status = data.status;
    if (data.adminNote !== undefined) patch.adminNote = data.adminNote;
    return getLeadStore().update(data.id, patch);
  });
