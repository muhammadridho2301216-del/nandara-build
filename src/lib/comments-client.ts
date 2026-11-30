/** Pengiriman komentar media dari browser (FR-W4), dipakai /pantau & admin. */
import type { PublicComment } from "./comments";

/** Kirim multipart ke endpoint komentar; lempar Error berisi pesan server bila gagal. */
export async function postCommentTo(
  url: string,
  fields: Record<string, string>,
  file: File | null,
): Promise<PublicComment> {
  const fd = new FormData();
  for (const [k, v] of Object.entries(fields)) fd.append(k, v);
  if (file) {
    // Foto HP sering > 6 MB → kompres dulu (sama seperti unggahan admin).
    if (file.type.startsWith("image/")) {
      const { compressImage } = await import("@/components/admin/upload");
      const blob = await compressImage(file);
      const ext = blob.type === "image/webp" ? "webp" : "jpg";
      fd.append("file", blob, `${file.name.replace(/\.[^.]+$/, "")}.${ext}`);
    } else {
      fd.append("file", file);
    }
  }
  const res = await fetch(url, { method: "POST", body: fd });
  const body = (await res.json().catch(() => ({}))) as { comment?: PublicComment; error?: string };
  if (!res.ok || !body.comment) throw new Error(body.error ?? "Komentar gagal terkirim.");
  return body.comment;
}
