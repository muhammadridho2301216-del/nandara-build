import { Film, ImagePlus, Loader2, X } from "lucide-react";
import { useState } from "react";

import { galeriCounter, portalFileUrl, sortGaleri, type GaleriItem } from "@/lib/portal-types";
import { SortToggle, type Urut } from "@/components/site/sort-toggle";

import { inputCls } from "./ui";

/** Galeri dokumentasi proyek di admin: unggah foto/video, ubah tanggal ambil, hapus. */
export function GalleryAdmin({
  items,
  busy,
  onAdd,
  onDate,
  onRemove,
}: {
  items: GaleriItem[];
  busy: boolean;
  onAdd: (files: FileList | null) => void;
  onDate: (id: string, tanggal: string) => void;
  onRemove: (id: string) => void;
}) {
  const [urut, setUrut] = useState<Urut>("terbaru");
  const shown = sortGaleri(items, urut);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="tabular text-sm text-abu" data-testid="galeri-counter">
          {galeriCounter(items)}
        </p>
        <SortToggle value={urut} onChange={setUrut} />
      </div>
      <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        {shown.map((g) => (
          <li key={g.id} className="rounded-md border border-batu p-2" data-testid="galeri-item">
            <div className="relative aspect-[4/3] overflow-hidden rounded bg-pasir">
              {g.jenis === "video" ? (
                <div className="grid h-full place-items-center text-abu">
                  <Film className="h-6 w-6" aria-hidden />
                  <span className="sr-only">Video</span>
                </div>
              ) : (
                <img
                  src={portalFileUrl(g.id, { w: 400 })}
                  alt=""
                  className="h-full w-full object-cover"
                />
              )}
              <button
                type="button"
                aria-label={`Hapus ${g.nama || "media"}`}
                onClick={() => onRemove(g.id)}
                className="absolute right-1 top-1 grid h-7 w-7 place-items-center rounded-full bg-arang/80 text-kapur"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
            <p className="mt-2 truncate font-mono text-xs text-beton" title={g.nama}>
              {g.nama || "Foto laporan"}
            </p>
            <input
              type="date"
              aria-label={`Tanggal ambil ${g.nama || g.id}`}
              value={g.tanggal}
              onChange={(e) => onDate(g.id, e.target.value)}
              className={`${inputCls} mt-1 h-9 text-sm`}
            />
          </li>
        ))}
        <li>
          <label className="grid aspect-[4/3] h-full min-h-32 cursor-pointer place-items-center rounded-md border-2 border-dashed border-batu text-center text-xs text-abu hover:border-emas-ink">
            <span className="grid place-items-center gap-1">
              {busy ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <ImagePlus className="h-5 w-5" />
              )}
              Tambah foto/video
            </span>
            <input
              type="file"
              aria-label="Tambah foto atau video galeri"
              accept="image/jpeg,image/png,image/webp,video/mp4,video/quicktime,video/webm"
              multiple
              className="sr-only"
              onChange={(e) => {
                onAdd(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        </li>
      </ul>
      <p className="mt-3 text-xs text-abu">
        Tanggal ambil dibaca otomatis dari foto (EXIF) atau tanggal file; bisa dikoreksi. Video maks
        50 MB (MP4, MOV, WebM).
      </p>
    </div>
  );
}
