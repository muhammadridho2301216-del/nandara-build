/**
 * Workspace gabungan (FR-W9–W14): tampilan lintas proyek untuk tim internal.
 * TIDAK PERNAH dibuka ke klien. Aman dipakai di client maupun server.
 */
import type { ClientProject, IzinTayang, PayStatus } from "./portal-types";
import type { SessionRole } from "./roles";

export const WS_SECTIONS = ["proyek", "termin", "kalender", "feed", "arsip"] as const;
export type WsSection = (typeof WS_SECTIONS)[number];

export const WS_LABEL: Record<WsSection, string> = {
  proyek: "Proyek aktif",
  termin: "Ringkasan termin",
  kalender: "Kalender & beban tim",
  feed: "Update terbaru",
  arsip: "Arsip proyek selesai",
};

/**
 * Matriks akses workspace gabungan — PRD v1.2 Bagian 19.3:
 * - Owner & Direktur: lihat semua (Direktur juga mencatat izin tayang arsip).
 * - Keuangan: ringkasan termin lintas proyek (FR-W11).
 * - Project Manager: daftar proyek, indikator telat, kalender & beban tim.
 * - Marketing & Sosial Media/Konten: arsip proyek selesai saja, read-only.
 * - Admin website: tidak ada (mengelola akun & data pendukung). Klien: tidak ada akses.
 */
export const WORKSPACE_ACCESS: Record<SessionRole, readonly WsSection[]> = {
  owner: WS_SECTIONS,
  direktur: WS_SECTIONS,
  keuangan: ["termin"],
  pm: ["proyek", "kalender"],
  marketing: ["arsip"],
  konten: ["arsip"],
  admin_web: [],
  akun_lama: WS_SECTIONS,
};

/** Hanya Direktur (dan akun bersama lama selama migrasi) yang mencatat izin tayang. */
export const canGrantIzin = (role: SessionRole) => role === "direktur" || role === "akun_lama";

const DAY = 24 * 60 * 60 * 1000;
const toTime = (d: string) => new Date(`${d}T00:00:00Z`).getTime();
export const todayStr = () => new Date().toISOString().slice(0, 10);
const r2 = (n: number) => Math.round(n * 100) / 100;

/* ───────────── FR-W10: indikator keterlambatan ───────────── */

export type Tone = "hijau" | "kuning" | "merah" | "abu";

/** Selisih (poin persen) progres aktual terhadap jadwal yang masih dianggap hijau / kuning. */
export const BATAS_KUNING = 5;
export const BATAS_MERAH = 15;

export type Jadwal = {
  tone: Tone;
  label: string;
  /** % yang seharusnya tercapai hari ini menurut jadwal (linier mulai → target). */
  rencana: number | null;
  /** Aktual − rencana (poin persen), negatif = tertinggal. */
  selisih: number | null;
};

/**
 * Bandingkan progres aktual dengan jadwal. Rencana = linier dari tanggal mulai ke target.
 * Hijau: tertinggal < 5 poin; kuning: 5–15 poin; merah: > 15 poin, atau target sudah lewat
 * sementara progres belum 100%.
 */
export function jadwalStatus(
  p: Pick<ClientProject, "mulai" | "target" | "progres" | "status">,
  today = todayStr(),
): Jadwal {
  if (p.status === "selesai" || p.progres >= 100)
    return { tone: "hijau", label: "Selesai", rencana: 100, selisih: r2(p.progres - 100) };
  if (!p.mulai || !p.target || toTime(p.target) <= toTime(p.mulai))
    return { tone: "abu", label: "Jadwal belum diisi", rencana: null, selisih: null };
  const total = toTime(p.target) - toTime(p.mulai);
  const lewat = Math.min(Math.max(toTime(today) - toTime(p.mulai), 0), total);
  const rencana = r2((lewat / total) * 100);
  const selisih = r2(p.progres - rencana);
  if (toTime(today) > toTime(p.target)) {
    const hari = Math.round((toTime(today) - toTime(p.target)) / DAY);
    return { tone: "merah", label: `Lewat target ${hari} hari`, rencana: 100, selisih };
  }
  if (selisih >= -BATAS_KUNING) return { tone: "hijau", label: "Sesuai jadwal", rencana, selisih };
  if (selisih >= -BATAS_MERAH)
    return { tone: "kuning", label: "Perlu perhatian", rencana, selisih };
  return { tone: "merah", label: "Terlambat", rencana, selisih };
}

/** Tahapan yang sedang dikerjakan (pertama yang belum selesai). */
export function tahapanAktif(p: Pick<ClientProject, "tahapan">): {
  nama: string;
  selesai: number;
  total: number;
} {
  const selesai = p.tahapan.filter((t) => t.status === "selesai").length;
  const now =
    p.tahapan.find((t) => t.status === "berjalan") ?? p.tahapan.find((t) => t.status !== "selesai");
  return {
    nama: now?.nama ?? (p.tahapan.length ? "Semua tahapan selesai" : "–"),
    selesai,
    total: p.tahapan.length,
  };
}

/* ───────────── FR-W11: termin lintas proyek ───────────── */

export type TerminKelas = "masuk" | "jatuh_tempo" | "menunggak" | "belum";

export const TERMIN_KELAS_LABEL: Record<TerminKelas, string> = {
  masuk: "Sudah masuk",
  jatuh_tempo: "Jatuh tempo",
  menunggak: "Menunggak",
  belum: "Belum jatuh tempo",
};

/**
 * Kelas satu termin. Tanggal termin = tanggal jatuh tempo/penagihan.
 * - lunas → sudah masuk
 * - belum lunas & tanggal sudah lewat → menunggak
 * - belum lunas & (sudah ditagih, atau jatuh tempo hari ini) → jatuh tempo
 * - selain itu → belum jatuh tempo
 */
export function terminKelas(
  t: { status: PayStatus; tanggal: string },
  today = todayStr(),
): TerminKelas {
  if (t.status === "lunas") return "masuk";
  if (t.tanggal && t.tanggal < today) return "menunggak";
  if (t.status === "ditagih" || t.tanggal === today) return "jatuh_tempo";
  return "belum";
}

export function hariTelat(tanggal: string, today = todayStr()): number {
  return tanggal ? Math.max(0, Math.round((toTime(today) - toTime(tanggal)) / DAY)) : 0;
}

/* ───────────── Bentuk data yang dikirim ke workspace ───────────── */

export type WsProyek = {
  id: string;
  judul: string;
  namaKlien: string;
  lokasi: string;
  status: ClientProject["status"];
  progres: number;
  mulai: string;
  target: string;
  pm: string;
  tim: string;
  tahapan: { nama: string; selesai: number; total: number };
  jadwal: Jadwal;
};

export type WsTerminItem = {
  proyekId: string;
  judul: string;
  label: string;
  nominal: number;
  tanggal: string;
  status: PayStatus;
  kelas: TerminKelas;
  hariTelat: number;
};

export type WsTermin = {
  total: Record<TerminKelas, { jumlah: number; nominal: number }>;
  /** Jatuh tempo & menunggak — yang perlu ditindaklanjuti Keuangan. */
  tindakLanjut: WsTerminItem[];
  perProyek: {
    id: string;
    judul: string;
    nilaiKontrak: number;
    masuk: number;
    jatuhTempo: number;
    menunggak: number;
    sisa: number;
  }[];
};

export type WsKalender = {
  proyek: {
    id: string;
    judul: string;
    tim: string;
    pm: string;
    mulai: string;
    target: string;
    tone: Tone;
  }[];
  tim: { nama: string; jumlah: number; proyek: string[] }[];
  pm: { nama: string; jumlah: number }[];
};

export type WsFeed = {
  foto: { id: string; proyek: string; tanggal: string; nama: string }[];
  aktivitas: {
    id: string;
    createdAt: string;
    proyek: string;
    aksi: string;
    ringkasan: string;
    actorNama: string;
  }[];
};

export type WsArsip = {
  id: string;
  judul: string;
  /** Nama klien hanya untuk Owner/Direktur — tidak untuk tim konten. */
  namaKlien: string | null;
  lokasi: string;
  mulai: string;
  target: string;
  foto: number;
  video: number;
  panorama: number;
  /** Contoh foto (id file galeri) untuk dilihat di admin. */
  sampel: string[];
  izinTayang: IzinTayang | null;
}[];

export type WorkspaceData = {
  sections: WsSection[];
  today: string;
  bolehIzin: boolean;
  proyek?: WsProyek[];
  termin?: WsTermin;
  kalender?: WsKalender;
  feed?: WsFeed;
  arsip?: WsArsip;
};
