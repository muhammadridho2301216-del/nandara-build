import { createFileRoute } from "@tanstack/react-router";

const MAX_IMAGE = 6 * 1024 * 1024;
const MAX_PDF = 15 * 1024 * 1024;
const MAX_VIDEO = 50 * 1024 * 1024;
const IMAGES = new Set(["image/webp", "image/jpeg", "image/png"]);
/** Hanya untuk scope privat (dokumen & galeri proyek). */
const PRIVATE_ONLY = new Set(["application/pdf", "video/mp4", "video/quicktime", "video/webm"]);

/**
 * Upload file (khusus admin). Body multipart: "file" + opsional "scope".
 * scope=public  → foto portofolio (gambar saja), disajikan publik lewat /media/:id
 * scope=private → foto/video galeri & dokumen klien (gambar/video/PDF), hanya lewat
 *                 /api/portal/file/:id
 */
export const Route = createFileRoute("/api/admin/upload")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        // Tolak request lintas situs (CSRF): Origin harus sama dengan host.
        const origin = request.headers.get("origin");
        const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
        if (!origin || !host || new URL(origin).host !== host) {
          return Response.json({ error: "Origin tidak valid" }, { status: 403 });
        }
        const { getCurrentAdmin, hasAnyAccess } = await import("@/server/admin-auth");
        if (!(await getCurrentAdmin()))
          return Response.json({ error: "Tidak diizinkan" }, { status: 401 });

        const form = await request.formData().catch(() => null);
        const file = form?.get("file");
        if (!(file instanceof File))
          return Response.json({ error: "File tidak ada" }, { status: 400 });
        const isPrivate = form?.get("scope") === "private";
        // File privat = foto progres & dokumen proyek berjalan; publik = portofolio & artikel.
        const allowed = isPrivate
          ? await hasAnyAccess(["proyek", "ubah"])
          : await hasAnyAccess(["portofolio", "ubah"], ["artikel", "ubah"]);
        if (!allowed) return Response.json({ error: "Tidak diizinkan" }, { status: 403 });
        const okType = IMAGES.has(file.type) || (isPrivate && PRIVATE_ONLY.has(file.type));
        if (!okType) {
          return Response.json(
            {
              error: isPrivate
                ? "Format harus JPG, PNG, WebP, MP4, MOV, WebM, atau PDF"
                : "Format harus JPG, PNG, atau WebP",
            },
            { status: 415 },
          );
        }
        const maxOf = (type: string) =>
          type.startsWith("video/") ? MAX_VIDEO : type === "application/pdf" ? MAX_PDF : MAX_IMAGE;
        const max = maxOf(file.type);
        if (file.size > max) {
          return Response.json(
            { error: `Ukuran maksimal ${max / 1024 / 1024} MB` },
            { status: 413 },
          );
        }
        const bytes = new Uint8Array(await file.arrayBuffer());
        // Cek tanda tangan file (bukan hanya header Content-Type).
        const ascii = (a: number, b: number) => String.fromCharCode(...bytes.slice(a, b));
        const isJpg = bytes[0] === 0xff && bytes[1] === 0xd8;
        const isPng = bytes[0] === 0x89 && bytes[1] === 0x50;
        const isWebp = ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP";
        const isPdf = isPrivate && ascii(0, 5) === "%PDF-";
        // MP4/MOV: kotak "ftyp" di byte 4–8; brand "qt  " = QuickTime. WebM: tanda EBML.
        const isFtyp = isPrivate && ascii(4, 8) === "ftyp";
        const isMov = isFtyp && ascii(8, 12) === "qt  ";
        const isWebm =
          isPrivate &&
          bytes[0] === 0x1a &&
          bytes[1] === 0x45 &&
          bytes[2] === 0xdf &&
          bytes[3] === 0xa3;
        const mime = isPdf
          ? "application/pdf"
          : isJpg
            ? "image/jpeg"
            : isPng
              ? "image/png"
              : isWebp
                ? "image/webp"
                : isMov
                  ? "video/quicktime"
                  : isFtyp
                    ? "video/mp4"
                    : isWebm
                      ? "video/webm"
                      : null;
        if (!mime) return Response.json({ error: "File tidak valid" }, { status: 415 });
        // Batas ukuran mengikuti isi file sebenarnya (mis. gambar berlabel video tetap 6 MB).
        if (file.size > maxOf(mime)) {
          return Response.json(
            { error: `Ukuran maksimal ${maxOf(mime) / 1024 / 1024} MB` },
            { status: 413 },
          );
        }
        const { getContentStores } = await import("@/server/content-store");
        const stores = getContentStores();
        const id = await (isPrivate ? stores.privateMedia : stores.media).put(bytes, mime);
        return Response.json({ id, mime });
      },
    },
  },
});
