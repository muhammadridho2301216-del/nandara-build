import { createFileRoute } from "@tanstack/react-router";

/**
 * Upload file (khusus admin). Body multipart: "file" + opsional "scope".
 * scope=public  → foto portofolio & artikel (gambar saja), disajikan publik lewat /media/:id
 * scope=proyek  → media portofolio (gambar + video MP4/WebM khusus proyek, §16.2),
 *                 disajikan publik lewat /media/:id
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
        const isProject = form?.get("scope") === "proyek";
        // File privat = foto progres & dokumen proyek berjalan; publik = portofolio & artikel.
        const allowed = isPrivate
          ? await hasAnyAccess(["proyek", "ubah"])
          : await hasAnyAccess(["portofolio", "ubah"], ["artikel", "ubah"]);
        if (!allowed) return Response.json({ error: "Tidak diizinkan" }, { status: 403 });
        const checked = await checkUpload(
          file,
          isPrivate ? ["image", "pdf", "video"] : isProject ? ["image", "video"] : ["image"],
          isPrivate
            ? "Format harus JPG, PNG, WebP, MP4, MOV, WebM, atau PDF"
            : isProject
              ? "Format harus JPG, PNG, WebP, MP4, atau WebM"
              : "Format harus JPG, PNG, atau WebP",
        );
        if (!checked.ok) return Response.json({ error: checked.error }, { status: checked.status });
        // Video portofolio khusus proyek: hanya MP4/WebM (MOV tidak untuk publik, §16.2).
        if (isProject && checked.mime === "video/quicktime")
          return Response.json({ error: "Format video harus MP4 atau WebM" }, { status: 415 });
        const { bytes, mime } = checked;
        const { getContentStores } = await import("@/server/content-store");
        const stores = getContentStores();
        const id = await (isPrivate ? stores.privateMedia : stores.media).put(bytes, mime);
        return Response.json({ id, mime });
      },
    },
  },
});
