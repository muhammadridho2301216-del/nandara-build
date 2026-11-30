/**
 * Peran jabatan & hak akses dashboard admin (FR-A11, PRD v1.2 Bagian 19.3).
 * Aman dipakai di client maupun server. Server WAJIB memakai `can()` sebelum aksi apa pun;
 * pembatasan di UI hanya kenyamanan.
 */
import { z } from "zod";

export const ROLES = [
  "owner",
  "direktur",
  "keuangan",
  "pm",
  "marketing",
  "konten",
  "admin_web",
] as const;
export type Role = (typeof ROLES)[number];

/** Peran khusus sesi akun bersama lama (ADMIN_PASSWORD). Tidak bisa dipilih untuk akun baru. */
export type SessionRole = Role | "akun_lama";

export const ROLE_LABEL: Record<SessionRole, string> = {
  owner: "Owner",
  direktur: "Direktur",
  keuangan: "Keuangan",
  pm: "Project Manager",
  marketing: "Marketing",
  konten: "Sosial Media/Konten",
  admin_web: "Admin website",
  akun_lama: "Akun bersama (lama)",
};

export const ADMIN_TABS = [
  "leads",
  "proyek",
  "portofolio",
  "testimoni",
  "artikel",
  "harga",
  "workspace",
  "akun",
] as const;
export type AdminTab = (typeof ADMIN_TABS)[number];

export const TAB_LABEL: Record<AdminTab, string> = {
  leads: "Calon klien",
  proyek: "Proyek berjalan",
  portofolio: "Portofolio",
  testimoni: "Testimoni",
  artikel: "Artikel",
  harga: "Harga & termin",
  workspace: "Workspace",
  akun: "Akun",
};

/**
 * lihat  = boleh membuka tab, tanpa mengubah apa pun
 * termin = (khusus Proyek berjalan) hanya bagian termin & pembayaran yang boleh diubah
 * ubah   = akses penuh tab tersebut
 */
export type Access = "lihat" | "termin" | "ubah";
export type AccessMap = Partial<Record<AdminTab, Access>>;

const ALL_VIEW: AccessMap = {
  workspace: "lihat",
  leads: "lihat",
  proyek: "lihat",
  portofolio: "lihat",
  testimoni: "lihat",
  artikel: "lihat",
  harga: "lihat",
  akun: "lihat",
};

/**
 * Matriks akses per jabatan, diturunkan dari PRD Bagian 19.3:
 * - Owner: lihat semua (read-only).
 * - Direktur: lihat semua; menyetujui perubahan besar → mengubah proyek berjalan, izin tayang
 *   portofolio (Pasal 5), dan harga & termin.
 * - Keuangan: bagian termin & pembayaran proyek; melihat skema harga & termin.
 * - Project Manager: input utama proyek berjalan.
 * - Marketing: pipeline calon klien; melihat portofolio, testimoni, harga (read-only).
 * - Sosial Media/Konten: bahan konten → portofolio, testimoni, artikel.
 * - Admin website: mengelola akun & data pendukung (konten, harga).
 */
export const ROLE_ACCESS: Record<SessionRole, AccessMap> = {
  owner: ALL_VIEW,
  direktur: {
    leads: "lihat",
    proyek: "ubah",
    portofolio: "ubah",
    testimoni: "lihat",
    artikel: "lihat",
    harga: "ubah",
    workspace: "lihat",
  },
  // Workspace gabungan (FR-W9–W14): bagian yang tampil per jabatan diatur WORKSPACE_ACCESS.
  keuangan: { proyek: "termin", harga: "lihat", workspace: "lihat" },
  pm: { proyek: "ubah", workspace: "lihat" },
  marketing: {
    leads: "ubah",
    portofolio: "lihat",
    testimoni: "lihat",
    harga: "lihat",
    workspace: "lihat",
  },
  konten: { portofolio: "ubah", testimoni: "ubah", artikel: "ubah", workspace: "lihat" },
  admin_web: {
    portofolio: "ubah",
    testimoni: "ubah",
    artikel: "ubah",
    harga: "ubah",
    akun: "ubah",
  },
  // Akun bersama lama tetap berakses penuh agar tidak ada yang terkunci saat migrasi.
  akun_lama: Object.fromEntries(ADMIN_TABS.map((t) => [t, "ubah"])) as AccessMap,
};

export function accessOf(role: SessionRole, tab: AdminTab): Access | undefined {
  return ROLE_ACCESS[role][tab];
}

/** Apakah peran punya minimal tingkat akses `need` di tab ini. */
export function can(role: SessionRole, tab: AdminTab, need: Access = "lihat"): boolean {
  const a = accessOf(role, tab);
  if (!a) return false;
  if (need === "lihat") return true;
  if (need === "termin") return a === "termin" || a === "ubah";
  return a === "ubah";
}

export function visibleTabs(role: SessionRole): AdminTab[] {
  return ADMIN_TABS.filter((t) => can(role, t));
}

/* ───────────── Akun ───────────── */

export const MIN_USER_PASSWORD = 12;
/** Nama pengguna yang dipakai akun bersama lama; tidak bisa dipakai akun baru. */
export const LEGACY_USERNAME = "admin";

export type AdminUser = {
  id: string;
  createdAt: string;
  username: string;
  nama: string;
  role: Role;
  aktif: boolean;
};

const password = z
  .string()
  .min(MIN_USER_PASSWORD, `Kata sandi minimal ${MIN_USER_PASSWORD} karakter`)
  .max(200, "Kata sandi terlalu panjang");

export const usernameSchema = z
  .string()
  .trim()
  .toLowerCase()
  .regex(/^[a-z0-9._-]{3,32}$/, "Nama pengguna 3–32 karakter: huruf kecil, angka, titik, - atau _")
  .refine((u) => u !== LEGACY_USERNAME, `Nama pengguna "${LEGACY_USERNAME}" sudah dipakai sistem`);

export const createUserSchema = z.object({
  username: usernameSchema,
  nama: z.string().trim().min(2, "Isi nama lengkap").max(100),
  role: z.enum(ROLES),
  password,
});
export type CreateUserInput = z.input<typeof createUserSchema>;

export const updateUserSchema = z.object({
  id: z.string().min(1).max(64),
  nama: z.string().trim().min(2, "Isi nama lengkap").max(100).optional(),
  role: z.enum(ROLES).optional(),
  aktif: z.boolean().optional(),
  password: password.optional(),
});
export type UpdateUserInput = z.input<typeof updateUserSchema>;

/** Identitas yang sedang masuk, dikirim ke dashboard. */
export type AdminMe = { id: string | null; nama: string; username: string; role: SessionRole };
