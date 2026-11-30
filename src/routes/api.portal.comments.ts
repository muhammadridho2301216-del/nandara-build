import { createFileRoute } from "@tanstack/react-router";

/**
 * Komentar media (FR-W4) oleh klien pemilik proyek (sesi portal).
 * Body multipart: mediaId, isi, parentId (opsional, balasan), file (opsional).
 */
export const Route = createFileRoute("/api/portal/comments")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleCommentPost } = await import("@/server/comments");
        return handleCommentPost(request, "klien");
      },
    },
  },
});
