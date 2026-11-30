import { Crosshair, Eye, ImagePlus, Loader2, Plus, Trash2 } from "lucide-react";
import { useRef, useState } from "react";

import { TourViewer } from "@/components/site/tour-viewer";
import type { PannellumViewer } from "@/lib/pannellum";
import { newItemId, portalFileUrl, type TurRuang, type TurVersi } from "@/lib/portal-types";
import { formatTanggal } from "@/lib/utils";

import { Btn, inputCls } from "./ui";
import { uploadPanorama } from "./upload";

const round1 = (n: number) => Math.round(n * 10) / 10;

/**
 * Tur virtual 360° di admin (FR-W3): ruangan/lantai, panorama per milestone (versi lama
 * tetap tersimpan), dan titik navigasi antar ruangan.
 */
export function TourAdmin({
  ruang,
  onChange,
  onUploaded,
  onDropFile,
}: {
  ruang: TurRuang[];
  onChange: (r: TurRuang[]) => void;
  /** File baru diunggah (dibersihkan bila editor dibatalkan). */
  onUploaded: (id: string) => void;
  /** File tidak dipakai lagi (dihapus saat proyek disimpan). */
  onDropFile: (id: string) => void;
}) {
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [milestone, setMilestone] = useState<Record<string, string>>({});
  const [preview, setPreview] = useState("");
  const viewerRef = useRef<PannellumViewer | null>(null);
  const setAt = (i: number, patch: Partial<TurRuang>) =>
    onChange(ruang.map((r, k) => (k === i ? { ...r, ...patch } : r)));

  async function upload(i: number, file: File | undefined) {
    const r = ruang[i];
    if (!file || !r) return;
    const label = (milestone[r.id] ?? "").trim();
    if (label.length < 2) {
      setError(`Isi label milestone untuk ${r.nama || `ruangan ${i + 1}`} sebelum mengunggah.`);
      return;
    }
    setBusy(r.id);
    setError("");
    try {
      const up = await uploadPanorama(file);
      onUploaded(up.id);
      const versi: TurVersi = { ...up, milestone: label };
      // Pakai data terbaru (unggahan bisa lama).
      onChange(ruang.map((x) => (x.id === r.id ? { ...x, versi: [...x.versi, versi] } : x)));
      setMilestone((m) => ({ ...m, [r.id]: "" }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload gagal");
    } finally {
      setBusy("");
    }
  }

  const previewRuang = ruang.filter((r) => r.versi.length > 0);

  return (
    <div>
      <p className="-mt-2 mb-4 text-sm text-abu">
        Unggah foto panorama/360° per ruangan atau lantai (mode panorama HP atau kamera 360°).
        Unggahan baru = versi milestone baru; versi lama tetap tersimpan dan bisa dipilih klien.
      </p>

      <div className="space-y-4">
        {ruang.map((r, i) => (
          <div key={r.id} className="rounded-md border border-batu p-4" data-testid="tur-ruang">
            <div className="flex flex-wrap items-center gap-2">
              <input
                aria-label={`Nama ruangan ${i + 1}`}
                className={`${inputCls} flex-1`}
                placeholder="mis. Ruang tamu / Lantai 2"
                value={r.nama}
                onChange={(e) => setAt(i, { nama: e.target.value })}
              />
              {r.versi.length > 0 && (
                <Btn variant="ghost" onClick={() => setPreview(preview === r.id ? "" : r.id)}>
                  <Eye className="h-4 w-4" aria-hidden />
                  {preview === r.id ? "Tutup pratinjau" : "Pratinjau"}
                </Btn>
              )}
              <Btn
                variant="danger"
                aria-label={`Hapus ruangan ${i + 1}`}
                onClick={() => {
                  if (!confirm(`Hapus ruangan "${r.nama}" beserta semua panoramanya?`)) return;
                  r.versi.forEach((v) => onDropFile(v.id));
                  onChange(ruang.filter((_, k) => k !== i));
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Btn>
            </div>

            {/* Versi per milestone (lama → baru; terakhir = tampilan bawaan) */}
            <ul className="mt-3 space-y-2">
              {r.versi.map((v, j) => (
                <li
                  key={v.id}
                  className="flex items-center gap-3 rounded-md bg-pasir/60 p-2"
                  data-testid="tur-versi"
                >
                  <img
                    src={portalFileUrl(v.id, { w: 400 })}
                    alt=""
                    className="h-12 w-24 shrink-0 rounded object-cover"
                  />
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="text-arang">
                      {v.milestone}
                      {j === r.versi.length - 1 && (
                        <span className="ml-2 rounded-full bg-emas/25 px-2 py-0.5 text-xs text-[#5c4415]">
                          terbaru
                        </span>
                      )}
                    </p>
                    <p className="truncate font-mono text-xs text-abu">
                      {v.tanggal ? formatTanggal(v.tanggal) : "–"} · {v.nama || "panorama"} ·{" "}
                      {v.lebar}×{v.tinggi}
                    </p>
                  </div>
                  <Btn
                    variant="danger"
                    aria-label={`Hapus panorama ${r.nama} ${v.milestone}`}
                    onClick={() => {
                      if (!confirm(`Hapus panorama milestone "${v.milestone}"?`)) return;
                      onDropFile(v.id);
                      setAt(i, { versi: r.versi.filter((x) => x.id !== v.id) });
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Btn>
                </li>
              ))}
            </ul>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <input
                aria-label={`Milestone panorama ${i + 1}`}
                className={`${inputCls} max-w-xs`}
                placeholder={
                  r.versi.length ? "Milestone baru, mis. Finishing" : "mis. Struktur selesai"
                }
                value={milestone[r.id] ?? ""}
                onChange={(e) => setMilestone((m) => ({ ...m, [r.id]: e.target.value }))}
              />
              <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md bg-pasir px-4 text-sm font-medium text-arang hover:bg-batu">
                {busy === r.id ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ImagePlus className="h-4 w-4" />
                )}
                {r.versi.length ? "Perbarui panorama" : "Unggah panorama"}
                <input
                  type="file"
                  aria-label={`File panorama ${i + 1}`}
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(e) => {
                    void upload(i, e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
              </label>
            </div>

            {/* Titik navigasi */}
            <div className="mt-4 border-t border-batu pt-3">
              <p className="text-sm font-medium text-arang">Titik navigasi</p>
              {r.titik.length > 0 && (
                <p className="mt-0.5 text-xs text-abu">
                  Tujuan · arah horizontal (yaw, −180–180°) · arah vertikal (pitch, −90–90°)
                </p>
              )}
              <ul className="mt-2 space-y-2">
                {r.titik.map((t, j) => {
                  const setT = (patch: Partial<typeof t>) =>
                    setAt(i, { titik: r.titik.map((x, k) => (k === j ? { ...x, ...patch } : x)) });
                  const tag = `${i + 1}.${j + 1}`;
                  return (
                    <li key={t.id} className="grid gap-2 sm:grid-cols-[1fr_7rem_7rem_auto]">
                      <select
                        aria-label={`Tujuan titik ${tag}`}
                        className={inputCls}
                        value={t.keRuang}
                        onChange={(e) => setT({ keRuang: e.target.value })}
                      >
                        <option value="">Pilih ruangan tujuan…</option>
                        {ruang
                          .filter((x) => x.id !== r.id)
                          .map((x) => (
                            <option key={x.id} value={x.id}>
                              Ke {x.nama || "ruangan tanpa nama"}
                            </option>
                          ))}
                      </select>
                      <input
                        aria-label={`Yaw titik ${tag}`}
                        title="Arah horizontal (−180 s.d. 180°)"
                        type="number"
                        step="0.1"
                        min={-180}
                        max={180}
                        className={`${inputCls} tabular`}
                        value={t.yaw}
                        onChange={(e) => setT({ yaw: Number(e.target.value) || 0 })}
                      />
                      <input
                        aria-label={`Pitch titik ${tag}`}
                        title="Arah vertikal (−90 s.d. 90°)"
                        type="number"
                        step="0.1"
                        min={-90}
                        max={90}
                        className={`${inputCls} tabular`}
                        value={t.pitch}
                        onChange={(e) => setT({ pitch: Number(e.target.value) || 0 })}
                      />
                      <Btn
                        variant="danger"
                        aria-label={`Hapus titik ${tag}`}
                        onClick={() => setAt(i, { titik: r.titik.filter((_, k) => k !== j) })}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Btn>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-2 flex flex-wrap gap-2">
                <Btn
                  variant="ghost"
                  disabled={ruang.length < 2}
                  onClick={() =>
                    setAt(i, {
                      titik: [...r.titik, { id: newItemId(), keRuang: "", yaw: 0, pitch: 0 }],
                    })
                  }
                >
                  <Plus className="h-4 w-4" aria-hidden /> Tambah titik
                </Btn>
                {preview === r.id && (
                  <Btn
                    variant="ghost"
                    disabled={ruang.length < 2}
                    onClick={() => {
                      const v = viewerRef.current;
                      if (!v || v.getScene() !== r.id) return;
                      setAt(i, {
                        titik: [
                          ...r.titik,
                          {
                            id: newItemId(),
                            keRuang: "",
                            yaw: round1(v.getYaw()),
                            pitch: round1(v.getPitch()),
                          },
                        ],
                      });
                    }}
                  >
                    <Crosshair className="h-4 w-4" aria-hidden /> Titik di tengah tampilan
                  </Btn>
                )}
              </div>
              {ruang.length < 2 && (
                <p className="mt-1 text-xs text-abu">
                  Tambah minimal 2 ruangan untuk membuat titik.
                </p>
              )}
            </div>

            {preview === r.id && previewRuang.length > 0 && (
              <TourViewer
                className="mt-4 aspect-video"
                ruang={previewRuang}
                pilihan={{}}
                scene={r.id}
                onSceneChange={(id) => id !== r.id && setPreview(id)}
                viewerRef={viewerRef}
              />
            )}
          </div>
        ))}
      </div>

      {error && (
        <p role="alert" className="mt-3 text-sm text-danger">
          {error}
        </p>
      )}
      <Btn
        variant="ghost"
        className="mt-3"
        onClick={() => onChange([...ruang, { id: newItemId(), nama: "", versi: [], titik: [] }])}
      >
        <Plus className="h-4 w-4" aria-hidden /> Tambah ruangan
      </Btn>
    </div>
  );
}
