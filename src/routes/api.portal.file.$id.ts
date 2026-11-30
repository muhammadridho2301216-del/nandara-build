import { createFileRoute } from "@tanstack/react-router";

/**
 * File privat portal (foto/video galeri, foto laporan & dokumen).
 * Mendukung header Range agar video bisa diputar & digeser (wajib untuk Safari/iOS).
 * Hanya untuk admin, atau klien yang sedang login dan pemilik proyek berisi file tsb.
 */
export const Route = createFileRoute("/api/portal/file/$id")({
  server: {
    handlers: {
      GET: async ({ params, request }) => {
        const id = params.id;
        if (!/^[A-Za-z0-9._-]{1,64}$/.test(id))
          return new Response("Tidak ditemukan", { status: 404 });

        const { hasAnyAccess, getPortalSession, adminEnabled } =
          await import("@/server/admin-auth");
        if (!adminEnabled()) return new Response("Tidak ditemukan", { status: 404 });
        const { getClientProjectStore } = await import("@/server/portal-store");
        const { projectFileIds } = await import("@/lib/portal-types");

        let docName: string | undefined;
        // Arsip workspace (FR-W14): jabatan konten/marketing boleh melihat foto, video & panorama
        // proyek SELESAI saja — bukan dokumen (RAB/SPK), bukan proyek berjalan.
        const arsipBoleh = async () => {
          const { getCurrentAdmin } = await import("@/server/admin-auth");
          const me = await getCurrentAdmin();
          const { WORKSPACE_ACCESS } = await import("@/lib/workspace");
          if (!me || !WORKSPACE_ACCESS[me.role].includes("arsip")) return false;
          const all = await getClientProjectStore().list();
          return all.some(
            (p) =>
              p.status === "selesai" &&
              (p.galeri.some((g) => g.id === id) ||
                p.tur.ruang.some((r) => r.versi.some((v) => v.id === id))),
          );
        };
        if (!(await hasAnyAccess(["proyek", "lihat"])) && !(await arsipBoleh())) {
          const projectId = (await getPortalSession()).data.projectId;
          const project = projectId ? await getClientProjectStore().get(projectId) : undefined;
          if (!project || !project.aktif) {
            return new Response("Tidak diizinkan", { status: 403 });
          }
          if (!projectFileIds(project).has(id)) {
            // Lampiran komentar (FR-W4) hanya untuk klien pemilik proyek komentar itu.
            const { getCommentStore } = await import("@/server/comments-store");
            const comment = await getCommentStore().findByAttachment(id);
            if (!comment || comment.projectId !== project.id) {
              return new Response("Tidak diizinkan", { status: 403 });
            }
            docName = comment.lampiran?.nama.replace(/\.[^.]+$/, "") || undefined;
          }
          docName ??=
            project.dokumen.find((d) => d.id === id)?.nama ??
            (project.galeri.find((g) => g.id === id)?.nama.replace(/\.[^.]+$/, "") || undefined);
        }

        const url = new URL(request.url);
        const w = Number(url.searchParams.get("w") ?? 0);
        const width = [400, 800, 1200, 1600].includes(w) ? w : undefined;
        const { getContentStores } = await import("@/server/content-store");
        const file = await getContentStores().privateMedia.get(id, width);
        if (!file) return new Response("Tidak ditemukan", { status: 404 });

        const ext =
          file.mime === "application/pdf"
            ? "pdf"
            : file.mime === "video/quicktime"
              ? "mov"
              : (file.mime.split("/")[1] ?? "bin");
        const safeName = (docName ?? "dokumen").replace(/[^\w\- ]+/g, "").trim() || "dokumen";
        const disposition = url.searchParams.get("dl") ? "attachment" : "inline";
        const headers: Record<string, string> = {
          "content-type": file.mime,
          "content-disposition": `${disposition}; filename="${safeName}.${ext}"`,
          // Dokumen tidak di-cache; foto/video hanya 5 menit agar pencabutan akses cepat berlaku.
          "cache-control":
            file.mime === "application/pdf" ? "private, no-store" : "private, max-age=300",
          "accept-ranges": "bytes",
          "x-content-type-options": "nosniff",
          "x-robots-tag": "noindex",
        };
        const size = file.data.byteLength;
        const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.get("range") ?? "");
        if (range && (range[1] || range[2])) {
          // "bytes=a-b", "bytes=a-" atau "bytes=-n" (n byte terakhir).
          let start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
          let end = range[1] && range[2] ? Number(range[2]) : size - 1;
          end = Math.min(end, size - 1);
          if (start > end || start >= size) {
            return new Response(null, {
              status: 416,
              headers: { ...headers, "content-range": `bytes */${size}` },
            });
          }
          start = Math.max(0, start);
          return new Response(file.data.slice(start, end + 1) as BodyInit, {
            status: 206,
            headers: {
              ...headers,
              "content-range": `bytes ${start}-${end}/${size}`,
              "content-length": String(end - start + 1),
            },
          });
        }
        return new Response(file.data as BodyInit, {
          headers: { ...headers, "content-length": String(size) },
        });
      },
    },
  },
});
