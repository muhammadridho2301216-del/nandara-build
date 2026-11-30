/**
 * Portal klien "Pantau Proyek": tipe & skema proyek berjalan.
 * Aman dipakai di client maupun server.
 */
import { z } from "zod";

export const STAGE_STATUS = ["belum", "berjalan", "selesai"] as const;
export const PAY_STATUS = ["belum", "ditagih", "lunas"] as const;
export type PayStatus = (typeof PAY_STATUS)[number];
export const PROJECT_STATUS = ["persiapan", "berjalan", "selesai"] as const;
export const DOC_TYPES = ["RAB", "SPK", "Gambar kerja", "Berita acara", "Lainnya"] as const;

export const PROJECT_STATUS_LABEL: Record<(typeof PROJECT_STATUS)[number], string> = {
  persiapan: "Persiapan",
  berjalan: "Sedang dikerjakan",
  selesai: "Selesai",
};
export const STAGE_STATUS_LABEL: Record<(typeof STAGE_STATUS)[number], string> = {
  belum: "Belum mulai",
  berjalan: "Berjalan",
  selesai: "Selesai",
};
export const PAY_STATUS_LABEL: Record<(typeof PAY_STATUS)[number], string> = {
  belum: "Belum jatuh tempo",
  ditagih: "Ditagih",
  lunas: "Lunas",
};

const fileId = z.string().regex(/^[A-Za-z0-9._-]{1,64}$/);
const dateStr = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Format tanggal tidak valid")
  .or(z.literal(""));

/* ───────────── Progres fisik berbobot (FR-W1) ───────────── */

/** Bobot dalam persen dengan maksimal 2 desimal (mis. 12,5 atau 33,34). */
const bobot = z
  .number({ invalid_type_error: "Bobot harus berupa angka" })
  .min(0.01, "Bobot minimal 0,01%")
  .max(100, "Bobot maksimal 100%")
  .refine((v) => Math.abs(Math.round(v * 100) - v * 100) < 1e-6, "Bobot maksimal 2 angka desimal");

export const subPekerjaanSchema = z.object({
  id: z.string().max(64),
  nama: z.string().trim().min(2, "Nama sub-pekerjaan minimal 2 karakter").max(150),
  /** Persen terhadap pekerjaan induknya; total sub dalam satu pekerjaan = 100%. */
  bobot,
  selesai: z.boolean(),
});

export const pekerjaanSchema = z.object({
  id: z.string().max(64),
  nama: z.string().trim().min(2, "Nama pekerjaan minimal 2 karakter").max(150),
  /** Persen terhadap seluruh proyek; total semua pekerjaan = 100%. */
  bobot,
  sub: z.array(subPekerjaanSchema).max(50),
});

export type SubPekerjaan = z.output<typeof subPekerjaanSchema>;
export type Pekerjaan = z.output<typeof pekerjaanSchema>;

/** Persen → seperseratus persen (bilangan bulat) agar penjumlahan bebas galat pecahan. */
const toHundredths = (v: number) => Math.round(v * 100);

/** Total bobot dalam persen, dibulatkan 2 desimal. */
export function totalBobot(items: { bobot: number }[]): number {
  return items.reduce((s, x) => s + toHundredths(x.bobot), 0) / 100;
}

/** % selesai satu pekerjaan = jumlah bobot sub-pekerjaan yang selesai (2 desimal). */
export function persenPekerjaan(p: Pick<Pekerjaan, "sub">): number {
  return p.sub.reduce((s, x) => s + (x.selesai ? toHundredths(x.bobot) : 0), 0) / 100;
}

/** % kumulatif proyek = Σ bobot pekerjaan × % selesai pekerjaan (2 desimal). */
export function persenProyek(pekerjaan: Pick<Pekerjaan, "bobot" | "sub">[]): number {
  // bobot (1/100 %) × persen (1/100 %) / 100 % → satuan 1/10.000 %, lalu bulatkan ke 1/100 %.
  const raw = pekerjaan.reduce(
    (s, p) => s + toHundredths(p.bobot) * toHundredths(persenPekerjaan(p)),
    0,
  );
  return Math.round(raw / 10_000) / 100;
}

/** Tampilan Indonesia dengan 2 desimal, mis. 37,50. */
export function formatPersen(v: number): string {
  return v.toLocaleString("id-ID", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/**
 * Pesan peringatan bobot (kosong = valid). Dipakai di form admin & validasi server.
 * Aturan: total bobot pekerjaan = 100%; tiap pekerjaan punya ≥ 1 sub dan total bobot sub = 100%.
 */
export function bobotIssues(pekerjaan: Pick<Pekerjaan, "nama" | "bobot" | "sub">[]): string[] {
  if (pekerjaan.length === 0) return [];
  const issues: string[] = [];
  const total = totalBobot(pekerjaan);
  if (total !== 100) {
    issues.push(
      `Total bobot pekerjaan ${formatPersen(total)}% — harus tepat 100,00% (${total > 100 ? "kelebihan" : "kurang"} ${formatPersen(Math.abs(100 - total))}%).`,
    );
  }
  pekerjaan.forEach((p, i) => {
    const label = p.nama.trim() || `Pekerjaan ${i + 1}`;
    if (p.sub.length === 0) {
      issues.push(`"${label}" belum punya sub-pekerjaan.`);
      return;
    }
    const sub = totalBobot(p.sub);
    if (sub !== 100) {
      issues.push(
        `Total bobot sub-pekerjaan "${label}" ${formatPersen(sub)}% — harus tepat 100,00%.`,
      );
    }
  });
  return issues;
}

export const PEKERJAAN_MIGRASI = "Progres sebelumnya";

/**
 * Proyek lama (sebelum FR-W1) hanya punya `progres` % manual. Ubah menjadi satu pekerjaan
 * berbobot 100% yang menghasilkan persen yang sama: sub "selesai" berbobot = progres lama,
 * sisanya sub "belum". Aman dipanggil berulang (proyek yang sudah punya `pekerjaan` tidak diubah).
 */
export function migrateLegacyProgress<T extends { progres?: number; pekerjaan?: Pekerjaan[] }>(
  raw: T,
): T & { pekerjaan: Pekerjaan[]; progres: number } {
  if (Array.isArray(raw.pekerjaan)) {
    return { ...raw, pekerjaan: raw.pekerjaan, progres: persenProyek(raw.pekerjaan) };
  }
  const lama = Math.min(100, Math.max(0, Math.round(Number(raw.progres ?? 0) * 100) / 100));
  if (lama === 0) return { ...raw, pekerjaan: [], progres: 0 };
  const sub: SubPekerjaan[] = [
    { id: "migrasi-selesai", nama: "Pekerjaan yang sudah selesai", bobot: lama, selesai: true },
  ];
  if (lama < 100) {
    sub.push({
      id: "migrasi-sisa",
      nama: "Sisa pekerjaan",
      bobot: Math.round((100 - lama) * 100) / 100,
      selesai: false,
    });
  }
  const pekerjaan: Pekerjaan[] = [{ id: "migrasi", nama: PEKERJAAN_MIGRASI, bobot: 100, sub }];
  return { ...raw, pekerjaan, progres: persenProyek(pekerjaan) };
}

/** Id pendek untuk pekerjaan/sub baru (tidak butuh crypto.randomUUID yang hanya ada di HTTPS). */
export function newItemId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

/* ───────────── Galeri dokumentasi (FR-W2) ───────────── */

export const MEDIA_KIND = ["foto", "video"] as const;
export type MediaKind = (typeof MEDIA_KIND)[number];

export const galeriItemSchema = z.object({
  id: fileId,
  /** Nama file asli dari perangkat (bukti waktu & asal), kosong untuk foto lama. */
  nama: z.string().trim().max(200),
  /** Tanggal foto/video diambil (EXIF bila ada, selain itu tanggal file). */
  tanggal: dateStr,
  jenis: z.enum(MEDIA_KIND),
});
export type GaleriItem = z.output<typeof galeriItemSchema>;

/** Urutkan galeri menurut tanggal ambil; item tanpa tanggal selalu di akhir. */
export function sortGaleri<T extends { tanggal: string }>(
  items: T[],
  urut: "terbaru" | "terlama",
): T[] {
  return [...items].sort((a, b) => {
    if (!a.tanggal || !b.tanggal) return a.tanggal ? -1 : b.tanggal ? 1 : 0;
    return urut === "terbaru"
      ? b.tanggal.localeCompare(a.tanggal)
      : a.tanggal.localeCompare(b.tanggal);
  });
}

export function galeriCounter(items: { jenis: MediaKind }[]): string {
  const foto = items.filter((x) => x.jenis === "foto").length;
  const video = items.length - foto;
  return `${items.length} item · ${foto} foto · ${video} video`;
}

/**
 * Galeri memuat metadata SEMUA media proyek, termasuk foto di laporan progres.
 * Foto laporan lama (sebelum FR-W2) belum punya entri → dibuatkan dengan tanggal laporan
 * dan nama kosong. Entri yang filenya sudah tidak dipakai di mana pun dibiarkan (galeri
 * mandiri). Aman dipanggil berulang.
 */
export function withGaleri<
  T extends { laporan: { tanggal: string; foto: string[] }[]; galeri?: GaleriItem[] },
>(raw: T): T & { galeri: GaleriItem[] } {
  const galeri = Array.isArray(raw.galeri) ? [...raw.galeri] : [];
  const known = new Set(galeri.map((g) => g.id));
  for (const l of raw.laporan ?? []) {
    for (const id of l.foto) {
      if (known.has(id)) continue;
      known.add(id);
      galeri.push({ id, nama: "", tanggal: l.tanggal, jenis: "foto" });
    }
  }
  return { ...raw, galeri };
}

/* ───────────── Tur virtual 360° (FR-W3) ───────────── */

/** Satu foto panorama untuk satu milestone. Versi lama tetap disimpan. */
export const turVersiSchema = z.object({
  id: fileId,
  milestone: z.string().trim().min(2, "Isi label milestone, mis. Struktur selesai").max(80),
  tanggal: dateStr,
  /** Nama file asli dari perangkat. */
  nama: z.string().trim().max(200),
  /** Ukuran piksel hasil kompresi — menentukan sudut pandang (360° penuh atau sebagian). */
  lebar: z.number().int().min(1).max(20000),
  tinggi: z.number().int().min(1).max(20000),
});

/** Titik navigasi ke ruangan lain di tur yang sama (posisi dalam derajat). */
export const turTitikSchema = z.object({
  id: z.string().max(64),
  keRuang: z.string().max(64),
  yaw: z.number().min(-180).max(180),
  pitch: z.number().min(-90).max(90),
});

export const turRuangSchema = z.object({
  id: z.string().max(64),
  nama: z.string().trim().min(2, "Isi nama ruangan/lantai").max(80),
  /** Urut lama → baru; versi terakhir = tampilan bawaan. */
  versi: z.array(turVersiSchema).max(30),
  titik: z.array(turTitikSchema).max(20),
});

export type TurVersi = z.output<typeof turVersiSchema>;
export type TurTitik = z.output<typeof turTitikSchema>;
export type TurRuang = z.output<typeof turRuangSchema>;

/**
 * Sudut pandang panorama dari rasio gambar (Pannellum `haov`/`vaov`):
 * ±2:1 = 360°×180° penuh; lebih lebar = strip 360° (mode panorama HP);
 * lebih sempit = panorama sebagian dengan tinggi pandang ±90°.
 */
export function panoramaFov(v: Pick<TurVersi, "lebar" | "tinggi">): { haov: number; vaov: number } {
  const ratio = v.lebar / v.tinggi;
  if (ratio >= 1.9 && ratio <= 2.1) return { haov: 360, vaov: 180 };
  if (ratio > 2.1) return { haov: 360, vaov: Math.max(30, Math.round(360 / ratio)) };
  return { haov: Math.min(360, Math.round(ratio * 90)), vaov: 90 };
}

/** Versi yang ditampilkan per ruangan: pilihan pengguna, atau versi terbaru. */
export function versiAktif(r: TurRuang, pilihan: Record<string, string>): TurVersi | undefined {
  return r.versi.find((v) => v.id === pilihan[r.id]) ?? r.versi.at(-1);
}

/**
 * Normalisasi tur: proyek lama tanpa `tur` → kosong; titik yang menunjuk ruangan yang sudah
 * dihapus (atau ke dirinya sendiri) dibuang. Aman dipanggil berulang.
 */
export function withTur<T extends { tur?: { ruang: TurRuang[] } }>(
  raw: T,
): T & { tur: { ruang: TurRuang[] } } {
  const ruang = raw.tur?.ruang ?? [];
  const ids = new Set(ruang.map((r) => r.id));
  return {
    ...raw,
    tur: {
      ruang: ruang.map((r) => ({
        ...r,
        titik: r.titik.filter((t) => ids.has(t.keRuang) && t.keRuang !== r.id),
      })),
    },
  };
}

export const clientProjectSchema = z
  .object({
    id: z.string().max(64).optional(),
    namaKlien: z.string().trim().min(2, "Isi nama klien").max(100),
    waKlien: z
      .string()
      .transform((v) => v.replace(/\D/g, ""))
      .pipe(z.string().min(10, "Nomor WhatsApp klien minimal 10 digit").max(15)),
    judul: z.string().trim().min(3, "Isi judul proyek").max(200),
    lokasi: z.string().trim().max(200),
    mulai: dateStr,
    target: dateStr,
    nilaiKontrak: z.number().int().min(0).max(100_000_000_000),
    /** Akun Project Manager penanggung jawab (id admin_users), kosong = belum ditentukan. */
    pmId: z.string().max(64).default(""),
    /** Nama tim lapangan, mis. "Tim Pak Slamet" — untuk beban tim (FR-W12). */
    tim: z.string().trim().max(80).default(""),
    /** Progres fisik berbobot: pekerjaan → sub-pekerjaan (FR-W1). */
    pekerjaan: z.array(pekerjaanSchema).max(60),
    status: z.enum(PROJECT_STATUS),
    tahapan: z
      .array(
        z.object({
          nama: z.string().trim().min(2, "Nama tahapan minimal 2 karakter").max(120),
          status: z.enum(STAGE_STATUS),
          tanggal: dateStr,
        }),
      )
      .max(30),
    termin: z
      .array(
        z.object({
          label: z.string().trim().min(2, "Nama termin minimal 2 karakter").max(120),
          nominal: z.number().int().min(0).max(100_000_000_000),
          status: z.enum(PAY_STATUS),
          tanggal: dateStr,
        }),
      )
      .max(12),
    laporan: z
      .array(
        z.object({
          id: z.string().max(64),
          tanggal: dateStr,
          judul: z.string().trim().min(2, "Judul laporan minimal 2 karakter").max(200),
          catatan: z.string().trim().max(3000),
          foto: z.array(fileId).max(20),
        }),
      )
      .max(200),
    galeri: z.array(galeriItemSchema).max(500),
    tur: z.object({ ruang: z.array(turRuangSchema).max(40) }).default({ ruang: [] }),
    dokumen: z
      .array(
        z.object({
          id: fileId,
          nama: z.string().trim().min(2, "Nama dokumen minimal 2 karakter").max(150),
          jenis: z.enum(DOC_TYPES),
          mime: z.string().max(60),
        }),
      )
      .max(50),
    aktif: z.boolean(),
  })
  .superRefine((p, ctx) => {
    const [first] = bobotIssues(p.pekerjaan);
    if (first) ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["pekerjaan"], message: first });
    // Titik navigasi tur harus menunjuk ruangan lain yang ada (FR-W3).
    const ids = new Set(p.tur.ruang.map((r) => r.id));
    for (const r of p.tur.ruang) {
      if (r.titik.some((t) => !ids.has(t.keRuang) || t.keRuang === r.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["tur"],
          message: `Tur 360°: pilih ruangan tujuan untuk semua titik navigasi di "${r.nama}".`,
        });
        break;
      }
    }
  });

export type ClientProjectInput = z.input<typeof clientProjectSchema>;
/** Catatan izin tertulis Direktur untuk menayangkan bahan proyek ke publik (FR-W14). */
export type IzinTayang = { tanggal: string; catatan: string; oleh: string };

export type ClientProject = z.output<typeof clientProjectSchema> & {
  /** Hanya diubah lewat workspace arsip oleh Direktur; tidak pernah dari form proyek. */
  izinTayang?: IzinTayang | null;
  /** % kumulatif proyek, dihitung server dari `pekerjaan` (2 desimal). Bukan isian manual. */
  progres: number;
  id: string;
  kode: string;
  createdAt: string;
  updatedAt: string;
};

/** Data yang dikirim ke klien (tanpa nomor WA lengkap). */
export type PortalView = Omit<
  ClientProject,
  "waKlien" | "aktif" | "kode" | "pmId" | "tim" | "izinTayang"
>;

/** Semua id file privat yang dimiliki proyek (untuk cek izin unduh). */
export function projectFileIds(
  p: Pick<ClientProject, "laporan" | "dokumen"> & {
    galeri?: { id: string }[];
    tur?: { ruang: { versi: { id: string }[] }[] };
  },
): Set<string> {
  return new Set([
    ...p.laporan.flatMap((l) => l.foto),
    ...p.dokumen.map((d) => d.id),
    ...(p.galeri ?? []).map((g) => g.id),
    ...(p.tur?.ruang ?? []).flatMap((r) => r.versi.map((v) => v.id)),
  ]);
}

export function portalFileUrl(id: string, opts: { w?: number; download?: boolean } = {}): string {
  const q = new URLSearchParams();
  if (opts.w) q.set("w", String(opts.w));
  if (opts.download) q.set("dl", "1");
  const qs = q.toString();
  return `/api/portal/file/${encodeURIComponent(id)}${qs ? `?${qs}` : ""}`;
}

/** Kode akses: 8 karakter tanpa huruf/angka yang mirip (0/O, 1/I/L). */
export const KODE_ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export function normalizeKode(input: string): string {
  const c = input.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return c.length === 8 ? `${c.slice(0, 4)}-${c.slice(4)}` : c;
}
