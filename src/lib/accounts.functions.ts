/**
 * Server functions pengelolaan akun admin (tab "Akun", FR-A11).
 * Modul server diimpor dinamis di dalam handler agar tidak ikut ke bundle browser.
 */
import { createServerFn } from "@tanstack/react-start";

import { createUserSchema, updateUserSchema, type AdminUser } from "./roles";

type Result = { ok: true; user: AdminUser } | { ok: false; error: string };

export const adminListUsers = createServerFn({ method: "GET" }).handler(
  async (): Promise<AdminUser[]> => {
    const { requireAccess } = await import("@/server/admin-auth");
    await requireAccess("akun", "lihat");
    const { getAdminUserStore, toPublicUser } = await import("@/server/admin-users-store");
    return (await getAdminUserStore().list()).map(toPublicUser);
  },
);

export const adminCreateUser = createServerFn({ method: "POST" })
  .inputValidator(createUserSchema)
  .handler(async ({ data }): Promise<Result> => {
    const { requireAccess } = await import("@/server/admin-auth");
    await requireAccess("akun", "ubah");
    const { getAdminUserStore, toPublicUser, UsernameTakenError } =
      await import("@/server/admin-users-store");
    const { hashPassword } = await import("@/server/password");
    const store = getAdminUserStore();
    if (await store.findByUsername(data.username))
      return { ok: false, error: "Nama pengguna sudah dipakai" };
    try {
      const user = await store.create({
        username: data.username,
        nama: data.nama,
        role: data.role,
        aktif: true,
        passwordHash: await hashPassword(data.password),
      });
      return { ok: true, user: toPublicUser(user) };
    } catch (e) {
      if (e instanceof UsernameTakenError) return { ok: false, error: e.message };
      throw e;
    }
  });

export const adminUpdateUser = createServerFn({ method: "POST" })
  .inputValidator(updateUserSchema)
  .handler(async ({ data }): Promise<Result> => {
    const { requireAccess } = await import("@/server/admin-auth");
    const me = await requireAccess("akun", "ubah");
    const { getAdminUserStore, toPublicUser } = await import("@/server/admin-users-store");
    const { env } = await import("@/server/env");
    const store = getAdminUserStore();
    const user = await store.get(data.id);
    if (!user) return { ok: false, error: "Akun tidak ditemukan" };

    const changesAccess =
      (data.role !== undefined && data.role !== user.role) ||
      (data.aktif !== undefined && data.aktif !== user.aktif);
    if (changesAccess && me.id === user.id) {
      return { ok: false, error: "Peran dan status akun sendiri tidak bisa diubah." };
    }
    // Jangan sampai tidak ada lagi yang bisa mengelola akun.
    const losesAdmin =
      user.role === "admin_web" &&
      user.aktif &&
      ((data.role !== undefined && data.role !== "admin_web") || data.aktif === false);
    if (losesAdmin && !env.legacyLogin) {
      const admins = (await store.list()).filter((u) => u.role === "admin_web" && u.aktif);
      if (admins.length <= 1)
        return { ok: false, error: "Minimal harus ada satu Admin website yang aktif." };
    }

    const patch: Parameters<typeof store.update>[1] = {};
    if (data.nama !== undefined) patch.nama = data.nama;
    if (data.role !== undefined) patch.role = data.role;
    if (data.aktif !== undefined) patch.aktif = data.aktif;
    if (data.password !== undefined) {
      const { hashPassword } = await import("@/server/password");
      patch.passwordHash = await hashPassword(data.password);
    }
    // Reset kata sandi / nonaktif → sesi yang sedang berjalan milik akun ini berakhir.
    if (data.password !== undefined || data.aktif === false)
      patch.sessionVersion = user.sessionVersion + 1;
    return { ok: true, user: toPublicUser(await store.update(user.id, patch)) };
  });
