import { createFileRoute } from "@tanstack/react-router";

/**
 * Komentar media (FR-W4) oleh tim (akun admin berjabatan dengan akses ubah proyek).
 * Body multipart: mediaId, isi, parentId (opsional, balasan), projectId, file (opsional).
 */
export const Route = createFileRoute("/api/admin/comments")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { handleCommentPost } = await import("@/server/comments");
        return handleCommentPost(request, "tim");
      },
    },
  },
});
