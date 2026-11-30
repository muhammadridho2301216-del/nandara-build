/**
 * Sesi admin: cookie terenkripsi (useSession) + multi-akun dengan peran (FR-A11).
 *
 * - Akun pribadi: nama pengguna + kata sandi (hash scrypt) dari admin-users-store.
 * - Akun bersama lama: kata sandi ADMIN_PASSWORD (nama pengguna kosong / "admin"), akses penuh,
 *   agar tidak ada yang terkunci saat migrasi. Bisa ditutup dengan ADMIN_LEGACY_LOGIN=false.
 *
 * Peran & status aktif dibaca ulang dari database di setiap request, jadi menonaktifkan akun
 * atau mengubah perannya langsung berlaku. Reset kata sandi menaikkan sessionVersion sehingga
 * sesi lama akun itu tidak berlaku lagi.
 */
import { createHash, timingSafeEqual } from "node:crypto";

// Bukan React hook — fungsi sesi server h3; di-alias agar tidak dikira hook oleh linter.
import { useSession as openSession } from "@tanstack/react-start/server";

import { can, LEGACY_USERNAME, ROLES, type Access, type AdminMe, type AdminTab } from "@/lib/roles";

import { getAdminUserStore } from "./admin-users-store";
import { env } from "./env";
import { dummyHash, verifyPassword } from "./password";

type AdminSession = {
  /** Cookie sesi lama (sebelum multi-akun) — diperlakukan sebagai akun bersama lama. */
  admin?: boolean;
  legacy?: boolean;
  uid?: string;
  v?: number;
};

/**
 * Kunci enkripsi cookie sesi. WAJIB SESSION_SECRET acak ≥ 32 karakter.
 * (h3 menyegel cookie dengan PBKDF2 1 iterasi, jadi kunci yang diturunkan dari kata sandi
 * bisa ditebak offline dari cookie mana pun — karena itu tidak ada lagi fallback.)
 */
function secret(): string {
  return env.sessionSecret;
}

export const MIN_ADMIN_PASSWORD = 12;
export const MIN_SESSION_SECRET = 32;

/** Admin & portal hanya aktif bila sandi admin & SESSION_SECRET memadai. */
export function adminEnabled(): boolean {
  return (
    env.adminPassword.length >= MIN_ADMIN_PASSWORD && env.sessionSecret.length >= MIN_SESSION_SECRET
  );
}

export function getAdminSession() {
  return openSession<AdminSession>({
    password: secret(),
    name: "nb_admin",
    maxAge: 60 * 60 * 12,
    cookie: { httpOnly: true, sameSite: "lax", secure: env.cookieSecure, path: "/" },
  });
}

function legacyPasswordMatches(input: string): boolean {
  const a = createHash("sha256").update(input).digest();
  const b = createHash("sha256").update(env.adminPassword).digest();
  return adminEnabled() && env.legacyLogin && timingSafeEqual(a, b);
}

const LEGACY_ME: AdminMe = {
  id: null,
  nama: "Akun bersama",
  username: LEGACY_USERNAME,
  role: "akun_lama",
};

export type LoginResult = { ok: true; me: AdminMe } | { ok: false; error: string };

/** Cek kredensial dan, bila cocok, isi sesi. Pemanggil yang mencatat percobaan gagal. */
export async function loginAdmin(usernameRaw: string, password: string): Promise<LoginResult> {
  const username = usernameRaw.trim().toLowerCase();
  const session = await getAdminSession();

  if (username === "" || username === LEGACY_USERNAME) {
    if (!legacyPasswordMatches(password)) {
      return {
        ok: false,
        error: env.legacyLogin ? "Kata sandi salah." : "Masuk dengan nama pengguna Anda.",
      };
    }
    await session.clear();
    await session.update({ legacy: true });
    return { ok: true, me: LEGACY_ME };
  }

  const user = await getAdminUserStore().findByUsername(username);
  // Tetap hitung hash meski akun tidak ada agar waktu respons sama.
  const valid = await verifyPassword(password, user?.passwordHash ?? (await dummyHash()));
  if (!user || !valid) return { ok: false, error: "Nama pengguna atau kata sandi salah." };
  if (!user.aktif) return { ok: false, error: "Akun ini dinonaktifkan. Hubungi Admin website." };

  await session.clear();
  await session.update({ uid: user.id, v: user.sessionVersion });
  return {
    ok: true,
    me: { id: user.id, nama: user.nama, username: user.username, role: user.role },
  };
}

/** Siapa yang sedang masuk, atau null. Membaca ulang akun dari database. */
export async function getCurrentAdmin(): Promise<AdminMe | null> {
  if (!adminEnabled()) return null;
  const { data } = await getAdminSession();
  if (data.uid) {
    const user = await getAdminUserStore()
      .get(data.uid)
      .catch(() => undefined);
    if (
      !user ||
      !user.aktif ||
      user.sessionVersion !== data.v ||
      !(ROLES as readonly string[]).includes(user.role)
    )
      return null;
    return { id: user.id, nama: user.nama, username: user.username, role: user.role };
  }
  if ((data.legacy || data.admin) && env.legacyLogin) return LEGACY_ME;
  return null;
}

/** Wajib dipanggil di setiap aksi admin. Melempar bila tidak masuk / tidak berhak. */
export async function requireAccess(tab: AdminTab, need: Access = "lihat"): Promise<AdminMe> {
  const me = await getCurrentAdmin();
  if (!me || !can(me.role, tab, need)) throw new Error("Tidak diizinkan");
  return me;
}

/** Untuk route HTTP biasa: true bila peran yang masuk punya salah satu akses yang diminta. */
export async function hasAnyAccess(
  ...rules: [tab: AdminTab, need?: Access][]
): Promise<AdminMe | null> {
  const me = await getCurrentAdmin();
  if (!me) return null;
  return rules.some(([tab, need]) => can(me.role, tab, need ?? "lihat")) ? me : null;
}

/* ───────────── Sesi klien portal ───────────── */
type PortalSession = { projectId?: string };

export function getPortalSession() {
  return openSession<PortalSession>({
    password: secret(),
    name: "nb_portal",
    maxAge: 60 * 60 * 24 * 30,
    cookie: { httpOnly: true, sameSite: "lax", secure: env.cookieSecure, path: "/" },
  });
}
