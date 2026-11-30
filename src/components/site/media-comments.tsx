import { FileText, Loader2, Paperclip, X } from "lucide-react";
import { useState, type FormEvent } from "react";

import { COMMENT_MAX, threadsOf, type PublicComment } from "@/lib/comments";
import { portalFileUrl } from "@/lib/portal-types";
import { ROLE_LABEL } from "@/lib/roles";
import { cn } from "@/lib/utils";

const MAX_PDF = 15 * 1024 * 1024;

function formatWaktu(iso: string) {
  return new Date(iso).toLocaleString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function authorLabel(c: PublicComment) {
  if (c.penulis === "klien") return "Klien";
  return c.penulisRole === "klien" ? "Tim" : `Tim · ${ROLE_LABEL[c.penulisRole]}`;
}

/** Kirim komentar: (isi, file) → komentar tersimpan. Pemanggil menentukan endpoint. */
export type PostComment = (data: {
  isi: string;
  file: File | null;
  parentId: string;
}) => Promise<PublicComment>;

function CommentForm({
  label,
  submitLabel,
  autoFocus,
  onSubmit,
  onCancel,
}: {
  label: string;
  submitLabel: string;
  autoFocus?: boolean;
  onSubmit: (isi: string, file: File | null) => Promise<void>;
  onCancel?: () => void;
}) {
  const [isi, setIsi] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!isi.trim() && !file) {
      setError("Tulis komentar atau lampirkan file.");
      return;
    }
    if (file && file.type === "application/pdf" && file.size > MAX_PDF) {
      setError("Lampiran PDF maksimal 15 MB.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await onSubmit(isi.trim(), file);
      setIsi("");
      setFile(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Komentar gagal terkirim.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-2">
      <textarea
        aria-label={label}
        value={isi}
        onChange={(e) => setIsi(e.target.value)}
        maxLength={COMMENT_MAX}
        rows={2}
        autoFocus={autoFocus}
        placeholder="Tulis pertanyaan atau catatan…"
        className="w-full rounded-md border border-batu bg-white px-3 py-2 text-[0.9375rem] text-arang focus:border-emas-ink"
      />
      <div className="flex flex-wrap items-center gap-2">
        <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-md bg-pasir px-3 text-sm text-arang hover:bg-batu">
          <Paperclip className="h-4 w-4" aria-hidden />
          {file ? "Ganti lampiran" : "Lampirkan file"}
          <input
            type="file"
            aria-label={`Lampiran ${label.toLowerCase()}`}
            accept="image/jpeg,image/png,image/webp,application/pdf"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0] ?? null;
              e.target.value = "";
              if (f && !f.type.startsWith("image/") && f.type !== "application/pdf") {
                setError("Lampiran harus JPG, PNG, WebP, atau PDF.");
                return;
              }
              setError("");
              setFile(f);
            }}
          />
        </label>
        {file && (
          <span className="inline-flex max-w-full items-center gap-1 truncate text-sm text-beton">
            {file.name}
            <button
              type="button"
              aria-label="Hapus lampiran"
              onClick={() => setFile(null)}
              className="rounded p-1 hover:bg-pasir"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </span>
        )}
        <span className="flex-1" />
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="min-h-10 rounded-md px-3 text-sm text-abu hover:bg-pasir"
          >
            Batal
          </button>
        )}
        <button
          type="submit"
          disabled={busy}
          className="inline-flex min-h-10 items-center gap-2 rounded-md bg-arang px-4 text-sm font-medium text-kapur disabled:opacity-60"
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          {submitLabel}
        </button>
      </div>
      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}
    </form>
  );
}

function CommentItem({ c }: { c: PublicComment }) {
  return (
    <div data-testid="komentar">
      <p className="text-sm">
        <span className="text-arang">{c.penulisNama}</span>{" "}
        <span className="text-xs text-abu">· {authorLabel(c)}</span>
      </p>
      <p className="text-xs font-medium text-abu">{formatWaktu(c.createdAt)}</p>
      {c.isi && (
        <p className="mt-1 whitespace-pre-line text-[0.9375rem] leading-relaxed text-beton">
          {c.isi}
        </p>
      )}
      {c.lampiran && (
        <a
          href={portalFileUrl(c.lampiran.id)}
          target="_blank"
          rel="noreferrer"
          className="mt-2 inline-flex max-w-full items-center gap-2 rounded-md bg-pasir px-3 py-2 text-sm text-arang hover:bg-batu"
        >
          {c.lampiran.mime.startsWith("image/") ? (
            <img
              src={portalFileUrl(c.lampiran.id, { w: 400 })}
              alt=""
              className="h-10 w-10 rounded object-cover"
            />
          ) : (
            <FileText className="h-4 w-4 text-emas-ink" aria-hidden />
          )}
          <span className="truncate">{c.lampiran.nama}</span>
        </a>
      )}
    </div>
  );
}

/**
 * Thread komentar untuk satu foto/video (FR-W4). Balasan menempel ke komentar akar.
 * Tidak ada notifikasi eksternal: tim melihat komentar di admin, klien di /pantau.
 */
export function MediaComments({
  mediaId,
  comments,
  onPost,
  canPost = true,
  className,
}: {
  mediaId: string;
  comments: PublicComment[];
  onPost: PostComment;
  canPost?: boolean;
  className?: string;
}) {
  const [replyTo, setReplyTo] = useState("");
  const threads = threadsOf(comments, mediaId);

  return (
    <div className={cn("space-y-4", className)}>
      {threads.length === 0 && (
        <p className="text-sm text-abu">Belum ada komentar pada media ini.</p>
      )}
      {threads.map(({ root, replies }) => (
        <div key={root.id} className="rounded-md border border-batu p-4" data-testid="thread">
          <CommentItem c={root} />
          {replies.length > 0 && (
            <div className="mt-3 space-y-3 border-l border-garis pl-4">
              {replies.map((c) => (
                <CommentItem key={c.id} c={c} />
              ))}
            </div>
          )}
          {canPost &&
            (replyTo === root.id ? (
              <div className="mt-3 border-l border-garis pl-4">
                <CommentForm
                  label="Balasan"
                  submitLabel="Kirim balasan"
                  autoFocus
                  onCancel={() => setReplyTo("")}
                  onSubmit={async (isi, file) => {
                    await onPost({ isi, file, parentId: root.id });
                    setReplyTo("");
                  }}
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setReplyTo(root.id)}
                className="mt-3 text-sm text-emas-ink underline underline-offset-4 hover:text-arang"
              >
                Balas
              </button>
            ))}
        </div>
      ))}
      {canPost && (
        <CommentForm
          label="Komentar baru"
          submitLabel="Kirim komentar"
          onSubmit={async (isi, file) => {
            await onPost({ isi, file, parentId: "" });
          }}
        />
      )}
    </div>
  );
}
