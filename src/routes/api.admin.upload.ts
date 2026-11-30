import { createFileRoute } from "@tanstack/react-router";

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
        const { sameOrigin, checkUpload } = await import("@/server/file-check");
        // Tolak request lintas situs (CSRF): Origin harus sama dengan host.
        if (!sameOrigin(request)) {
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
        const checked = await checkUpload(
          file,
          isPrivate ? ["image", "pdf", "video"] : ["image"],
          isPrivate
            ? "Format harus JPG, PNG, WebP, MP4, MOV, WebM, atau PDF"
            : "Format harus JPG, PNG, atau WebP",
        );
        if (!checked.ok) return Response.json({ error: checked.error }, { status: checked.status });
        const { bytes, mime } = checked;
        const { getContentStores } = await import("@/server/content-store");
        const stores = getContentStores();
        const id = await (isPrivate ? stores.privateMedia : stores.media).put(bytes, mime);
        return Response.json({ id, mime });
      },
    },
  },
});
