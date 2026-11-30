import { Link } from "@tanstack/react-router";

import { mediaUrl, readingMinutes, type Article } from "@/lib/content-types";
import { formatTanggal } from "@/lib/utils";

/** Kartu artikel bersudut tegas: sampul (opsional), kategori · tanggal, judul, ringkasan. */
export function ArticleCard({ article }: { article: Article }) {
  return (
    <Link
      to="/artikel/$slug"
      params={{ slug: article.slug }}
      className="group flex flex-col overflow-hidden rounded-sharp border border-garis bg-white transition-colors duration-150 hover:border-arang"
    >
      {article.cover ? (
        <div className="overflow-hidden border-b border-garis bg-pasir">
          <img
            src={mediaUrl(article.cover, 800)}
            alt=""
            loading="lazy"
            className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        </div>
      ) : (
        <div className="flex aspect-[16/10] items-end border-b border-garis bg-pasir p-5">
          <span className="label-mono text-emas-ink">{article.kategori}</span>
        </div>
      )}
      <div className="flex flex-1 flex-col p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.08em] text-abu">
          {article.kategori} · {formatTanggal(article.tanggal)} · {readingMinutes(article.isi)} mnt
        </p>
        <h3 className="type-card-title mt-2 text-arang group-hover:text-emas-ink">
          {article.title}
        </h3>
        <p className="mt-2 line-clamp-3 text-[0.9375rem] leading-relaxed text-beton">
          {article.ringkasan}
        </p>
      </div>
    </Link>
  );
}
