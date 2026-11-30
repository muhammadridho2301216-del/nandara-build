/**
 * Validasi file unggahan (PRD Bagian 11): tipe dicek dari ISI file (tanda tangan / magic
 * bytes), bukan dari label Content-Type, dan batas ukuran mengikuti jenis sebenarnya.
 */

export const MAX_IMAGE = 6 * 1024 * 1024;
export const MAX_PDF = 15 * 1024 * 1024;
export const MAX_VIDEO = 50 * 1024 * 1024;

export type FileKind = "image" | "pdf" | "video";

export function maxBytes(mime: string): number {
  return mime.startsWith("video/") ? MAX_VIDEO : mime === "application/pdf" ? MAX_PDF : MAX_IMAGE;
}

/** Tebak MIME dari tanda tangan file; null bila bukan jenis yang diizinkan. */
export function sniffMime(bytes: Uint8Array, allow: FileKind[]): string | null {
  const ascii = (a: number, b: number) => String.fromCharCode(...bytes.slice(a, b));
  if (allow.includes("image")) {
    if (bytes[0] === 0xff && bytes[1] === 0xd8) return "image/jpeg";
    if (bytes[0] === 0x89 && bytes[1] === 0x50) return "image/png";
    if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "image/webp";
  }
  if (allow.includes("pdf") && ascii(0, 5) === "%PDF-") return "application/pdf";
  if (allow.includes("video")) {
    // MP4/MOV: kotak "ftyp" di byte 4–8; brand "qt  " = QuickTime. WebM: tanda EBML.
    if (ascii(4, 8) === "ftyp") return ascii(8, 12) === "qt  " ? "video/quicktime" : "video/mp4";
    if (bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3)
      return "video/webm";
  }
  return null;
}

const DECLARED: Record<FileKind, string[]> = {
  image: ["image/webp", "image/jpeg", "image/png"],
  pdf: ["application/pdf"],
  video: ["video/mp4", "video/quicktime", "video/webm"],
};

export type CheckedFile =
  { ok: true; bytes: Uint8Array; mime: string } | { ok: false; status: 413 | 415; error: string };

/** Periksa label tipe, ukuran awal, tanda tangan isi, lalu ukuran menurut jenis sebenarnya. */
export async function checkUpload(
  file: File,
  allow: FileKind[],
  formatMessage: string,
): Promise<CheckedFile> {
  if (!allow.some((k) => DECLARED[k].includes(file.type)))
    return { ok: false, status: 415, error: formatMessage };
  if (file.size > maxBytes(file.type))
    return {
      ok: false,
      status: 413,
      error: `Ukuran maksimal ${maxBytes(file.type) / 1024 / 1024} MB`,
    };
  const bytes = new Uint8Array(await file.arrayBuffer());
  const mime = sniffMime(bytes, allow);
  if (!mime) return { ok: false, status: 415, error: "File tidak valid" };
  // Batas ukuran mengikuti isi file sebenarnya (mis. gambar berlabel video tetap 6 MB).
  if (file.size > maxBytes(mime))
    return { ok: false, status: 413, error: `Ukuran maksimal ${maxBytes(mime) / 1024 / 1024} MB` };
  return { ok: true, bytes, mime };
}

/** Tolak request lintas situs (CSRF) untuk route HTTP biasa: Origin harus sama dengan host. */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get("origin");
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  try {
    return Boolean(origin && host && new URL(origin).host === host);
  } catch {
    return false;
  }
}
