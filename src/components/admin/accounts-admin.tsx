import { KeyRound, Loader2, Plus, X } from "lucide-react";
import { useState, type FormEvent } from "react";

import { adminCreateUser, adminUpdateUser } from "@/lib/accounts.functions";
import {
  MIN_USER_PASSWORD,
  ROLE_ACCESS,
  ROLE_LABEL,
  ROLES,
  TAB_LABEL,
  createUserSchema,
  visibleTabs,
  type AdminUser,
  type Role,
} from "@/lib/roles";
import { cn } from "@/lib/utils";
import { WORKSPACE_ACCESS, WS_LABEL } from "@/lib/workspace";

import { Btn, Field, inputCls } from "./ui";

/** Tab "Akun": buat, ubah peran, nonaktifkan, dan reset kata sandi akun admin. */
export function AccountsAdmin({
  items,
  onChange,
  meId,
  readOnly = false,
}: {
  items: AdminUser[];
  onChange: (items: AdminUser[]) => void;
  meId: string | null;
  readOnly?: boolean;
}) {
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const replace = (u: AdminUser) => onChange(items.map((x) => (x.id === u.id ? u : x)));

  async function update(
    id: string,
    patch: Omit<Parameters<typeof adminUpdateUser>[0]["data"], "id">,
  ) {
    setError("");
    const res = await adminUpdateUser({ data: { id, ...patch } });
    if (res.ok) replace(res.user);
    else setError(res.error);
    return res.ok;
  }

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-abu">
          {items.length} akun · {items.filter((u) => u.aktif).length} aktif
        </p>
        {!readOnly && !creating && (
          <Btn onClick={() => setCreating(true)}>
            <Plus className="h-4 w-4" aria-hidden />
            Akun baru
          </Btn>
        )}
      </div>

      {creating && (
        <CreateForm
          onCancel={() => setCreating(false)}
          onCreated={(u) => {
            onChange([...items, u]);
            setCreating(false);
          }}
        />
      )}

      {error && (
        <p role="alert" className="mt-4 text-sm text-danger">
          {error}
        </p>
      )}

      {items.length === 0 ? (
        <p className="mt-6 rounded-xl bg-white p-10 text-center text-abu">
          Belum ada akun pribadi. Buat satu akun untuk setiap anggota tim sesuai jabatannya.
        </p>
      ) : (
        <ul className="mt-6 space-y-3">
          {items.map((u) => (
            <UserRow
              key={u.id}
              user={u}
              self={u.id === meId}
              readOnly={readOnly}
              onUpdate={(patch) => update(u.id, patch)}
            />
          ))}
        </ul>
      )}

      <RoleMatrix />
    </div>
  );
}

function CreateForm({
  onCancel,
  onCreated,
}: {
  onCancel: () => void;
  onCreated: (u: AdminUser) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const parsed = createUserSchema.safeParse({
      nama: fd.get("nama"),
      username: fd.get("username"),
      role: fd.get("role"),
      password: fd.get("password"),
    });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Data belum lengkap");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await adminCreateUser({ data: parsed.data });
      if (res.ok) onCreated(res.user);
      else setError(res.error);
    } catch {
      setError("Gagal menyimpan. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-6 rounded-xl bg-white p-5 sm:p-8">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-2xl font-normal text-arang">Akun baru</h2>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Tutup"
          className="rounded-md p-2 hover:bg-pasir"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <Field label="Nama lengkap">
          <input name="nama" className={inputCls} autoComplete="off" required />
        </Field>
        <Field label="Nama pengguna" hint="Huruf kecil, angka, titik, - atau _ (mis. budi.pm)">
          <input
            name="username"
            className={`${inputCls} font-mono text-sm`}
            autoComplete="off"
            autoCapitalize="none"
            required
          />
        </Field>
        <Field label="Jabatan">
          <select name="role" className={inputCls} defaultValue="pm">
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABEL[r]}
              </option>
            ))}
          </select>
        </Field>
        <Field
          label="Kata sandi awal"
          hint={`Minimal ${MIN_USER_PASSWORD} karakter. Sampaikan langsung ke pemilik akun.`}
        >
          <input
            name="password"
            type="password"
            className={inputCls}
            autoComplete="new-password"
            minLength={MIN_USER_PASSWORD}
            required
          />
        </Field>
      </div>
      {error && (
        <p role="alert" className="mt-4 text-sm text-danger">
          {error}
        </p>
      )}
      <div className="mt-6 flex gap-3">
        <Btn type="submit" disabled={busy}>
          {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          Simpan akun
        </Btn>
        <Btn variant="ghost" onClick={onCancel} disabled={busy}>
          Batal
        </Btn>
      </div>
    </form>
  );
}

function UserRow({
  user,
  self,
  readOnly,
  onUpdate,
}: {
  user: AdminUser;
  self: boolean;
  readOnly: boolean;
  onUpdate: (patch: { role?: Role; aktif?: boolean; password?: string }) => Promise<boolean>;
}) {
  const [resetting, setResetting] = useState(false);
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");
  const locked = readOnly || self;

  async function run(patch: { role?: Role; aktif?: boolean; password?: string }, msg = "") {
    setBusy(true);
    setDone("");
    const ok = await onUpdate(patch);
    setBusy(false);
    if (ok && msg) setDone(msg);
    return ok;
  }

  return (
    <li className="rounded-xl bg-white p-5">
      <div className="grid gap-4 lg:grid-cols-[1.3fr_14rem_auto] lg:items-center">
        <div className="min-w-0">
          <p className={cn("text-lg", user.aktif ? "text-arang" : "text-abu line-through")}>
            {user.nama}
            {self && <span className="ml-2 text-sm text-abu no-underline">(Anda)</span>}
          </p>
          <p className="mt-0.5 font-mono text-sm text-abu">
            {user.username}
            {!user.aktif && " · nonaktif"}
          </p>
        </div>
        <div>
          <label htmlFor={`role-${user.id}`} className="sr-only">
            Jabatan {user.nama}
          </label>
          <select
            id={`role-${user.id}`}
            value={user.role}
            disabled={locked || busy}
            onChange={(e) => void run({ role: e.target.value as Role })}
            className={`${inputCls} disabled:bg-pasir/50`}
          >
            {ROLES.map((r) => (
              <option key={r} value={r}>
                {ROLE_LABEL[r]}
              </option>
            ))}
          </select>
        </div>
        {!readOnly && (
          <div className="flex flex-wrap items-center gap-2">
            <Btn
              variant="ghost"
              disabled={busy}
              aria-label={`Reset kata sandi ${user.nama}`}
              onClick={() => {
                setResetting((v) => !v);
                setDone("");
              }}
            >
              <KeyRound className="h-4 w-4" aria-hidden />
              Reset sandi
            </Btn>
            {!self && (
              <Btn
                variant={user.aktif ? "danger" : "ghost"}
                disabled={busy}
                onClick={() => {
                  if (
                    user.aktif &&
                    !confirm(`Nonaktifkan akun ${user.nama}? Sesinya langsung berakhir.`)
                  )
                    return;
                  void run({ aktif: !user.aktif });
                }}
              >
                {user.aktif ? "Nonaktifkan" : "Aktifkan"}
              </Btn>
            )}
          </div>
        )}
      </div>
      {resetting && (
        <form
          className="mt-4 flex flex-col gap-2 border-t border-batu pt-4 sm:flex-row sm:items-end"
          onSubmit={async (e) => {
            e.preventDefault();
            if (await run({ password: pw }, "Kata sandi baru tersimpan.")) {
              setPw("");
              setResetting(false);
            }
          }}
        >
          <Field label={`Kata sandi baru untuk ${user.username}`} className="flex-1">
            <input
              type="password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              minLength={MIN_USER_PASSWORD}
              autoComplete="new-password"
              required
              className={inputCls}
            />
          </Field>
          <Btn type="submit" disabled={busy || pw.length < MIN_USER_PASSWORD}>
            Simpan sandi
          </Btn>
        </form>
      )}
      {done && (
        <p role="status" className="mt-3 text-sm text-[#1f5a35]">
          {done}
        </p>
      )}
    </li>
  );
}

/** Ringkasan hak akses per jabatan (PRD Bagian 19.3). */
function RoleMatrix() {
  return (
    <details className="mt-10 rounded-xl bg-white p-5">
      <summary className="cursor-pointer text-[0.9375rem] font-medium text-arang">
        Hak akses per jabatan
      </summary>
      <ul className="mt-4 divide-y divide-batu text-sm">
        {ROLES.map((r) => (
          <li key={r} className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr]">
            <span className="text-arang">{ROLE_LABEL[r]}</span>
            <span className="text-beton">
              {visibleTabs(r)
                .map((t) => {
                  const a = ROLE_ACCESS[r][t];
                  if (t === "workspace")
                    return `Workspace: ${WORKSPACE_ACCESS[r].map((w) => WS_LABEL[w].toLowerCase()).join(", ")}`;
                  return `${TAB_LABEL[t]}${a === "lihat" ? " (lihat)" : a === "termin" ? " (termin saja)" : ""}`;
                })
                .join(" · ")}
            </span>
          </li>
        ))}
      </ul>
    </details>
  );
}
