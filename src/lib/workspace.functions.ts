/**
 * Server functions workspace gabungan (FR-W9–W14). Internal: butuh akun admin berjabatan;
 * sesi portal klien tidak pernah berlaku di sini. Hanya bagian yang boleh dilihat jabatan
 * yang dihitung & dikirim (WORKSPACE_ACCESS).
 */
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import type { ClientProject } from "./portal-types";
import {
  canGrantIzin,
  hariTelat,
  jadwalStatus,
  tahapanAktif,
  terminKelas,
  todayStr,
  WORKSPACE_ACCESS,
  type TerminKelas,
  type WorkspaceData,
  type WsTerminItem,
} from "./workspace";

async function requireWorkspace() {
  const { requireAccess } = await import("@/server/admin-auth");
  return requireAccess("workspace", "lihat");
}

export const getWorkspace = createServerFn({ method: "GET" }).handler(
  async (): Promise<WorkspaceData> => {
    const me = await requireWorkspace();
    const sections = [...WORKSPACE_ACCESS[me.role]];
    const today = todayStr();
    const data: WorkspaceData = { sections, today, bolehIzin: canGrantIzin(me.role) };
    if (sections.length === 0) return data;

    const { getClientProjectStore } = await import("@/server/portal-store");
    const projects = await getClientProjectStore().list();
    const aktif = projects.filter((p) => p.status !== "selesai");

    // Nama PM dari akun admin (tidak mengirim data akun lain).
    const { getAdminUserStore } = await import("@/server/admin-users-store");
    const users = await getAdminUserStore()
      .list()
      .catch(() => []);
    const pmName = (p: ClientProject) =>
      users.find((u) => u.id === p.pmId)?.nama ?? (p.pmId ? "Akun dihapus" : "");

    /* FR-W9 + FR-W10 */
    if (sections.includes("proyek")) {
      data.proyek = aktif
        .map((p) => ({
          id: p.id,
          judul: p.judul,
          namaKlien: p.namaKlien,
          lokasi: p.lokasi,
          status: p.status,
          progres: p.progres,
          mulai: p.mulai,
          target: p.target,
          pm: pmName(p),
          tim: p.tim,
          tahapan: tahapanAktif(p),
          jadwal: jadwalStatus(p, today),
        }))
        // Paling perlu perhatian di atas: merah → kuning → abu → hijau, lalu selisih terbesar.
        .sort((a, b) => {
          const rank = { merah: 0, kuning: 1, abu: 2, hijau: 3 };
          return (
            rank[a.jadwal.tone] - rank[b.jadwal.tone] ||
            (a.jadwal.selisih ?? 0) - (b.jadwal.selisih ?? 0)
          );
        });
    }

    /* FR-W11 */
    if (sections.includes("termin")) {
      const kelasList: TerminKelas[] = ["masuk", "jatuh_tempo", "menunggak", "belum"];
      const total = Object.fromEntries(
        kelasList.map((k) => [k, { jumlah: 0, nominal: 0 }]),
      ) as NonNullable<WorkspaceData["termin"]>["total"];
      const items: WsTerminItem[] = [];
      const perProyek: NonNullable<WorkspaceData["termin"]>["perProyek"] = [];
      for (const p of projects) {
        if (p.termin.length === 0) continue;
        const sum = { masuk: 0, jatuh_tempo: 0, menunggak: 0, belum: 0 };
        for (const t of p.termin) {
          const kelas = terminKelas(t, today);
          total[kelas].jumlah += 1;
          total[kelas].nominal += t.nominal;
          sum[kelas] += t.nominal;
          items.push({
            proyekId: p.id,
            judul: p.judul,
            label: t.label,
            nominal: t.nominal,
            tanggal: t.tanggal,
            status: t.status,
            kelas,
            hariTelat: kelas === "menunggak" ? hariTelat(t.tanggal, today) : 0,
          });
        }
        perProyek.push({
          id: p.id,
          judul: p.judul,
          nilaiKontrak: p.nilaiKontrak,
          masuk: sum.masuk,
          jatuhTempo: sum.jatuh_tempo,
          menunggak: sum.menunggak,
          sisa: Math.max(0, (p.nilaiKontrak || 0) - sum.masuk),
        });
      }
      data.termin = {
        total,
        tindakLanjut: items
          .filter((i) => i.kelas === "menunggak" || i.kelas === "jatuh_tempo")
          .sort((a, b) => b.hariTelat - a.hariTelat || a.tanggal.localeCompare(b.tanggal)),
        perProyek: perProyek.sort((a, b) => b.menunggak - a.menunggak || b.sisa - a.sisa),
      };
    }

    /* FR-W12 */
    if (sections.includes("kalender")) {
      const tim = new Map<string, string[]>();
      const pm = new Map<string, number>();
      for (const p of aktif) {
        const t = p.tim || "Belum ditentukan";
        tim.set(t, [...(tim.get(t) ?? []), p.judul]);
        const n = pmName(p) || "Belum ditentukan";
        pm.set(n, (pm.get(n) ?? 0) + 1);
      }
      data.kalender = {
        proyek: aktif
          .map((p) => ({
            id: p.id,
            judul: p.judul,
            tim: p.tim,
            pm: pmName(p),
            mulai: p.mulai,
            target: p.target,
            tone: jadwalStatus(p, today).tone,
          }))
          .sort((a, b) => (a.mulai || "9999").localeCompare(b.mulai || "9999")),
        tim: [...tim]
          .map(([nama, list]) => ({ nama, jumlah: list.length, proyek: list }))
          .sort((a, b) => b.jumlah - a.jumlah || a.nama.localeCompare(b.nama)),
        pm: [...pm]
          .map(([nama, jumlah]) => ({ nama, jumlah }))
          .sort((a, b) => b.jumlah - a.jumlah || a.nama.localeCompare(b.nama)),
      };
    }

    /* FR-W13 */
    if (sections.includes("feed")) {
      const { getActivityStore } = await import("@/server/activity-store");
      const aktivitas = await getActivityStore()
        .listRecent(["ubah_progres", "unggah_media", "laporan", "komentar"], 25)
        .catch(() => []);
      data.feed = {
        foto: aktif
          .flatMap((p) =>
            p.galeri
              .filter((g) => g.jenis === "foto")
              .map((g) => ({ id: g.id, proyek: p.judul, tanggal: g.tanggal, nama: g.nama })),
          )
          .sort((a, b) => b.tanggal.localeCompare(a.tanggal))
          .slice(0, 12),
        aktivitas: aktivitas.map((e) => ({
          id: e.id,
          createdAt: e.createdAt,
          proyek: e.projectJudul,
          aksi: e.aksi,
          ringkasan: e.ringkasan,
          actorNama: e.actorNama,
        })),
      };
    }

    /* FR-W14 */
    if (sections.includes("arsip")) {
      const lihatKlien = me.role === "owner" || me.role === "direktur" || me.role === "akun_lama";
      data.arsip = projects
        .filter((p) => p.status === "selesai")
        .map((p) => ({
          id: p.id,
          judul: p.judul,
          namaKlien: lihatKlien ? p.namaKlien : null,
          lokasi: p.lokasi,
          mulai: p.mulai,
          target: p.target,
          foto: p.galeri.filter((g) => g.jenis === "foto").length,
          video: p.galeri.filter((g) => g.jenis === "video").length,
          panorama: p.tur.ruang.reduce((s, r) => s + r.versi.length, 0),
          sampel: p.galeri
            .filter((g) => g.jenis === "foto")
            .slice(-6)
            .map((g) => g.id),
          izinTayang: p.izinTayang ?? null,
        }))
        .sort((a, b) => (b.target || "").localeCompare(a.target || ""));
    }
    return data;
  },
);

/**
 * Catat / cabut izin tertulis Direktur untuk menayangkan bahan proyek ke publik (FR-W14).
 * Hanya pencatatan internal — tidak mempublikasikan apa pun.
 */
export const adminSetIzinTayang = createServerFn({ method: "POST" })
  .inputValidator(
    z.object({
      id: z.string().min(1).max(64),
      izin: z
        .object({
          tanggal: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Isi tanggal surat izin"),
          catatan: z.string().trim().min(3, "Isi nomor/keterangan surat izin").max(300),
        })
        .nullable(),
    }),
  )
  .handler(async ({ data }) => {
    const me = await requireWorkspace();
    if (!canGrantIzin(me.role)) throw new Error("Tidak diizinkan");
    const { getClientProjectStore } = await import("@/server/portal-store");
    const s = getClientProjectStore();
    const p = await s.get(data.id);
    if (!p || p.status !== "selesai") throw new Error("Proyek selesai tidak ditemukan");
    const izinTayang = data.izin ? { ...data.izin, oleh: me.nama } : null;
    const { id: _i, kode: _k, createdAt: _c, updatedAt: _u, progres: _p, ...rest } = p;
    await s.save({ ...rest, id: p.id, izinTayang });
    const { logActivity } = await import("@/server/activity-store");
    await logActivity(me, p, [
      {
        aksi: "ubah_info",
        ringkasan: izinTayang
          ? `Mencatat izin tertulis Direktur untuk tayang publik (${izinTayang.tanggal}): ${izinTayang.catatan}.`
          : "Mencabut catatan izin tayang publik.",
      },
    ]);
    return { ok: true, izinTayang };
  });
