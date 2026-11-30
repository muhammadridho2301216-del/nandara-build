import { Loader2 } from "lucide-react";
import { useEffect, useState } from "react";

import { MediaComments } from "@/components/site/media-comments";
import { postCommentTo } from "@/lib/comments-client";
import { countByMedia, type MediaComment } from "@/lib/comments";
import { formatTanggal } from "@/lib/utils";
import { adminListComments } from "@/lib/portal.functions";
import type { GaleriItem } from "@/lib/portal-types";

import { inputCls } from "./ui";

/**
 * Komentar media di admin (FR-W4): tim membaca & membalas komentar klien per foto/video,
 * atau memulai thread baru. Hanya jabatan dengan akses ubah proyek yang bisa mengirim.
 */
export function CommentsAdmin({
  projectId,
  galeri,
  canPost,
}: {
  projectId: string;
  galeri: GaleriItem[];
  canPost: boolean;
}) {
  const [comments, setComments] = useState<MediaComment[] | null>(null);
  const [error, setError] = useState("");
  const [mediaId, setMediaId] = useState("");

  useEffect(() => {
    adminListComments({ data: { projectId } })
      .then((cs) => {
        setComments(cs);
        // Buka media dengan komentar terbaru lebih dulu.
        const last = cs.at(-1);
        setMediaId((m) => m || last?.mediaId || "");
      })
      .catch(() => setError("Gagal memuat komentar."));
  }, [projectId]);

  if (error) return <p className="text-sm text-danger">{error}</p>;
  if (!comments)
    return (
      <p className="flex items-center gap-2 text-sm text-abu">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Memuat…
      </p>
    );
  if (galeri.length === 0)
    return <p className="text-sm text-abu">Belum ada foto/video di galeri untuk dikomentari.</p>;

  const counts = countByMedia(comments);
  const label = (g: GaleriItem) =>
    `${g.nama || (g.jenis === "video" ? "Video" : "Foto")}${g.tanggal ? ` · ${formatTanggal(g.tanggal)}` : ""}`;
  const current = galeri.find((g) => g.id === mediaId);

  return (
    <div>
      <p className="text-sm text-abu">
        {comments.length} komentar di {Object.keys(counts).length} media.
      </p>
      <label className="mt-3 block max-w-md">
        <span className="mb-1.5 block text-sm font-medium text-arang">Media</span>
        <select className={inputCls} value={mediaId} onChange={(e) => setMediaId(e.target.value)}>
          <option value="">Pilih foto/video…</option>
          {galeri.map((g) => (
            <option key={g.id} value={g.id}>
              {label(g)}
              {counts[g.id] ? ` (${counts[g.id]} komentar)` : ""}
            </option>
          ))}
        </select>
      </label>
      {current && (
        <MediaComments
          className="mt-4"
          mediaId={current.id}
          comments={comments}
          canPost={canPost}
          onPost={async ({ isi, file, parentId }) => {
            const c = (await postCommentTo(
              "/api/admin/comments",
              { projectId, mediaId: current.id, isi, parentId },
              file,
            )) as MediaComment;
            setComments((xs) => [...(xs ?? []), c]);
            return c;
          }}
        />
      )}
    </div>
  );
}
