/**
 * Log aktivitas proyek (FR-W8): siapa mengubah/mengunggah apa, kapan, di proyek mana.
 * Internal saja — tidak pernah dikirim ke portal klien.
 */
import type { SessionRole } from "./roles";
import { formatPersen, PAY_STATUS_LABEL, type ClientProject, type TurRuang } from "./portal-types";

export const ACTIVITY_TYPES = [
  "buat_proyek",
  "ubah_info",
  "ubah_progres",
  "ubah_termin",
  "ubah_dokumen",
  "unggah_media",
  "hapus_media",
  "laporan",
  "komentar",
  "ganti_kode",
  "hapus_proyek",
] as const;
export type ActivityType = (typeof ACTIVITY_TYPES)[number];

export const ACTIVITY_LABEL: Record<ActivityType, string> = {
  buat_proyek: "Proyek dibuat",
  ubah_info: "Info proyek",
  ubah_progres: "Progres",
  ubah_termin: "Termin",
  ubah_dokumen: "Dokumen",
  unggah_media: "Unggah media",
  hapus_media: "Hapus media",
  laporan: "Laporan progres",
  komentar: "Komentar",
  ganti_kode: "Kode akses",
  hapus_proyek: "Proyek dihapus",
};

export type ActivityEntry = {
  id: string;
  createdAt: string;
  projectId: string;
  projectJudul: string;
  aksi: ActivityType;
  ringkasan: string;
  actorNama: string;
  actorUsername: string;
  /** Jabatan tim, atau "klien" untuk komentar dari portal. */
  actorRole: SessionRole | "klien";
};

export type ActivityChange = { aksi: ActivityType; ringkasan: string };

type Snapshot = Pick<
  ClientProject,
  | "judul"
  | "namaKlien"
  | "waKlien"
  | "lokasi"
  | "mulai"
  | "target"
  | "nilaiKontrak"
  | "status"
  | "tahapan"
  | "aktif"
  | "pekerjaan"
  | "progres"
  | "termin"
  | "dokumen"
  | "laporan"
  | "galeri"
> & { tur?: { ruang: TurRuang[] } };

const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const list = (xs: string[], max = 3) =>
  xs.length <= max ? xs.join(", ") : `${xs.slice(0, max).join(", ")} +${xs.length - max} lagi`;
const clip = (s: string) => (s.length > 990 ? `${s.slice(0, 987)}…` : s);

function countKinds(items: { jenis: "foto" | "video" }[]): string {
  const foto = items.filter((x) => x.jenis === "foto").length;
  const video = items.length - foto;
  return [foto && `${foto} foto`, video && `${video} video`].filter(Boolean).join(" & ");
}

/**
 * Bandingkan proyek sebelum & sesudah disimpan → daftar aktivitas yang dicatat.
 * `before` kosong = proyek baru.
 */
export function describeChanges(before: Snapshot | undefined, after: Snapshot): ActivityChange[] {
  const out: ActivityChange[] = [];
  const push = (aksi: ActivityType, ringkasan: string) =>
    out.push({ aksi, ringkasan: clip(ringkasan) });

  if (!before) {
    push("buat_proyek", `Proyek "${after.judul}" dibuat untuk ${after.namaKlien}.`);
  } else {
    const fields: [keyof Snapshot, string][] = [
      ["judul", "judul"],
      ["namaKlien", "nama klien"],
      ["waKlien", "nomor WA klien"],
      ["lokasi", "lokasi"],
      ["mulai", "tanggal mulai"],
      ["target", "target selesai"],
      ["nilaiKontrak", "nilai kontrak"],
      ["status", "status"],
      ["tahapan", "tahapan"],
    ];
    const changed = fields.filter(([k]) => !same(before[k], after[k])).map(([, l]) => l);
    if (changed.length) push("ubah_info", `Mengubah ${list(changed, 9)}.`);
    if (before.aktif !== after.aktif)
      push(
        "ubah_info",
        after.aktif ? "Akses portal klien diaktifkan." : "Akses portal klien dinonaktifkan.",
      );
  }

  // Progres berbobot
  if (!same(before?.pekerjaan ?? [], after.pekerjaan)) {
    const from = before ? formatPersen(before.progres) : "0,00";
    const to = formatPersen(after.progres);
    push(
      "ubah_progres",
      from === to
        ? `Rincian pekerjaan diubah (progres tetap ${to}%).`
        : `Progres ${from}% → ${to}%.`,
    );
  }

  // Termin
  const tBefore = before?.termin ?? [];
  if (!same(tBefore, after.termin)) {
    const notes: string[] = [];
    after.termin.forEach((t, i) => {
      const old = tBefore[i];
      if (!old) notes.push(`tambah "${t.label}"`);
      else if (old.status !== t.status)
        notes.push(`"${t.label}" ${PAY_STATUS_LABEL[old.status]} → ${PAY_STATUS_LABEL[t.status]}`);
      else if (!same(old, t)) notes.push(`ubah "${t.label}"`);
    });
    if (tBefore.length > after.termin.length)
      notes.push(`hapus ${tBefore.length - after.termin.length} termin`);
    push("ubah_termin", `Termin: ${list(notes.length ? notes : ["diubah"], 4)}.`);
  }

  // Dokumen
  const dBefore = before?.dokumen ?? [];
  const added = after.dokumen.filter((d) => !dBefore.some((x) => x.id === d.id));
  const removed = dBefore.filter((d) => !after.dokumen.some((x) => x.id === d.id));
  const renamed = after.dokumen.filter((d) => {
    const old = dBefore.find((x) => x.id === d.id);
    return old && (old.nama !== d.nama || old.jenis !== d.jenis);
  });
  if (added.length) push("ubah_dokumen", `Mengunggah dokumen ${list(added.map((d) => d.nama))}.`);
  if (removed.length)
    push("ubah_dokumen", `Menghapus dokumen ${list(removed.map((d) => d.nama))}.`);
  if (renamed.length)
    push("ubah_dokumen", `Mengubah data dokumen ${list(renamed.map((d) => d.nama))}.`);

  // Media galeri (termasuk foto laporan)
  const gBefore = before?.galeri ?? [];
  const gAdded = after.galeri.filter((g) => !gBefore.some((x) => x.id === g.id));
  const gRemoved = gBefore.filter((g) => !after.galeri.some((x) => x.id === g.id));
  if (gAdded.length) {
    const names = gAdded.map((g) => g.nama).filter(Boolean);
    push(
      "unggah_media",
      `Mengunggah ${countKinds(gAdded)}${names.length ? `: ${list(names)}` : ""}.`,
    );
  }
  if (gRemoved.length) push("hapus_media", `Menghapus ${countKinds(gRemoved)}.`);
  const redated = after.galeri.filter((g) => {
    const old = gBefore.find((x) => x.id === g.id);
    return old && old.tanggal !== g.tanggal;
  });
  if (redated.length) push("unggah_media", `Mengoreksi tanggal ambil ${redated.length} media.`);

  // Tur 360° (FR-W3): unggah = versi milestone baru; struktur ruangan/titik = info tur.
  const rBefore = before?.tur?.ruang ?? [];
  const rAfter = after.tur?.ruang ?? [];
  const versiOf = (rs: TurRuang[]) =>
    rs.flatMap((r) => r.versi.map((v) => ({ ...v, ruang: r.nama })));
  const vBefore = versiOf(rBefore);
  const vAfter = versiOf(rAfter);
  const vAdded = vAfter.filter((v) => !vBefore.some((x) => x.id === v.id));
  const vRemoved = vBefore.filter((v) => !vAfter.some((x) => x.id === v.id));
  if (vAdded.length)
    push(
      "unggah_media",
      `Mengunggah panorama 360° ${list(vAdded.map((v) => `${v.ruang} (${v.milestone})`))}.`,
    );
  if (vRemoved.length)
    push(
      "hapus_media",
      `Menghapus panorama 360° ${list(vRemoved.map((v) => `${v.ruang} (${v.milestone})`))}.`,
    );
  const rAdded = rAfter.filter((r) => !rBefore.some((x) => x.id === r.id));
  const rRemoved = rBefore.filter((r) => !rAfter.some((x) => x.id === r.id));
  const titikChanged = rAfter.some((r) => {
    const old = rBefore.find((x) => x.id === r.id);
    return old && (!same(old.titik, r.titik) || old.nama !== r.nama);
  });
  const turNotes = [
    rAdded.length ? `menambah ruangan ${list(rAdded.map((r) => r.nama))}` : "",
    rRemoved.length ? `menghapus ruangan ${list(rRemoved.map((r) => r.nama))}` : "",
    titikChanged ? "mengubah nama ruangan/titik navigasi" : "",
  ].filter(Boolean);
  if (turNotes.length) push("ubah_info", `Tur 360°: ${turNotes.join("; ")}.`);

  // Laporan progres
  const lBefore = before?.laporan ?? [];
  const lAdded = after.laporan.filter((l) => !lBefore.some((x) => x.id === l.id));
  const lRemoved = lBefore.filter((l) => !after.laporan.some((x) => x.id === l.id));
  const lEdited = after.laporan.filter((l) => {
    const old = lBefore.find((x) => x.id === l.id);
    return old && (old.judul !== l.judul || old.catatan !== l.catatan || old.tanggal !== l.tanggal);
  });
  if (lAdded.length)
    push("laporan", `Menambah laporan ${list(lAdded.map((l) => `"${l.judul}"`))}.`);
  if (lEdited.length)
    push("laporan", `Mengubah laporan ${list(lEdited.map((l) => `"${l.judul}"`))}.`);
  if (lRemoved.length)
    push("laporan", `Menghapus laporan ${list(lRemoved.map((l) => `"${l.judul}"`))}.`);

  return out;
}
