import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import {
  CalendarDays,
  Check,
  Circle,
  Download,
  FileText,
  Loader2,
  LogOut,
  MapPin,
  MessageSquare,
  Rotate3d,
  X,
} from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";

import { Wordmark } from "@/components/site/header";
import { MediaComments } from "@/components/site/media-comments";
import { postCommentTo } from "@/lib/comments-client";
import { SortToggle, type Urut } from "@/components/site/sort-toggle";
import { TourViewer } from "@/components/site/tour-viewer";
import { countByMedia, type PublicComment } from "@/lib/comments";
import { WhatsAppIcon } from "@/components/site/whatsapp-float";
import { waLink } from "@/content/site";
import {
  PAY_STATUS_LABEL,
  PROJECT_STATUS_LABEL,
  STAGE_STATUS_LABEL,
  formatPersen,
  galeriCounter,
  persenPekerjaan,
  portalFileUrl,
  sortGaleri,
  type GaleriItem,
  type TurRuang,
  versiAktif,
  type PortalView,
} from "@/lib/portal-types";
import {
  getPortalComments,
  getPortalState,
  portalLogin,
  portalLogout,
} from "@/lib/portal.functions";
import { cn, formatRupiah } from "@/lib/utils";

export const Route = createFileRoute("/pantau")({
  head: () => ({
    meta: [
      { title: "Pantau Proyek | Nandara Build" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  loader: () => getPortalState(),
  component: PantauPage,
});

function formatDate(d: string, long = false) {
  if (!d) return "–";
  return new Date(`${d}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: long ? "long" : "short",
    year: "numeric",
  });
}

function PantauPage() {
  const state = Route.useLoaderData();
  return (
    <div className="min-h-screen bg-kapur">
      <header className="border-b border-garis bg-white">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between px-5 sm:px-8">
          <Link to="/" aria-label="Ke website Nandara Build">
            <Wordmark />
          </Link>
          {state.status === "ok" ? (
            <LogoutButton />
          ) : (
            <span className="font-mono text-sm text-abu">Pantau Proyek</span>
          )}
        </div>
      </header>
      <main className="mx-auto max-w-[1200px] px-5 py-10 sm:px-8 md:py-14">
        {state.status === "disabled" && (
          <p className="mx-auto max-w-md rounded-xl bg-white p-8 text-center text-abu">
            Portal klien belum aktif.
          </p>
        )}
        {state.status === "login" && <Login />}
        {state.status === "ok" && <Dashboard p={state.project} />}
      </main>
    </div>
  );
}

function LogoutButton() {
  const router = useRouter();
  return (
    <button
      type="button"
      onClick={async () => {
        await portalLogout();
        await router.invalidate();
      }}
      className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm text-abu hover:bg-pasir hover:text-arang"
    >
      <LogOut className="h-4 w-4" aria-hidden />
      Keluar
    </button>
  );
}

function Login() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const kode = String(fd.get("kode") ?? "");
    const wa4 = String(fd.get("wa4") ?? "").replace(/\D/g, "");
    if (wa4.length !== 4) {
      setError("Masukkan 4 digit terakhir nomor WhatsApp Anda.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const res = await portalLogin({ data: { kode, wa4 } });
      if (res.ok) await router.invalidate();
      else setError(res.error);
    } catch {
      setError("Koneksi bermasalah. Coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-[2.25rem] font-normal uppercase leading-none tracking-[-0.03em] text-arang sm:text-[2.75rem]">
        Pantau proyek Anda
      </h1>
      <p className="mt-4 font-mono text-[0.9375rem] leading-relaxed text-beton">
        Lihat progres, foto laporan, termin pembayaran, dan dokumen proyek Anda kapan saja.
      </p>
      <form onSubmit={onSubmit} className="mt-8 rounded-xl bg-white p-6 sm:p-8">
        <label htmlFor="kode" className="block text-sm font-medium text-arang">
          Kode akses
        </label>
        <input
          id="kode"
          name="kode"
          required
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          placeholder="XXXX-XXXX"
          maxLength={12}
          className="mt-2 h-12 w-full rounded-md border border-batu px-4 font-mono text-lg uppercase tracking-[0.2em] text-arang"
        />
        <label htmlFor="wa4" className="mt-5 block text-sm font-medium text-arang">
          4 digit terakhir nomor WhatsApp
        </label>
        <input
          id="wa4"
          name="wa4"
          required
          inputMode="numeric"
          autoComplete="off"
          maxLength={4}
          placeholder="1234"
          className="mt-2 h-12 w-32 rounded-md border border-batu px-4 font-mono text-lg tracking-[0.3em] text-arang"
        />
        {error && (
          <p role="alert" className="mt-4 text-sm text-danger">
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={busy}
          className="mt-6 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md bg-emas px-6 font-medium text-arang hover:bg-emas-muda disabled:opacity-70"
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          Masuk
        </button>
      </form>
      <p className="mt-6 text-sm leading-relaxed text-abu">
        Kode akses dikirim tim Nandara Build lewat WhatsApp setelah SPK ditandatangani. Belum punya
        atau lupa?{" "}
        <a
          href={waLink("kode akses Pantau Proyek")}
          target="_blank"
          rel="noreferrer"
          className="text-emas-ink underline underline-offset-4"
        >
          Hubungi kami
        </a>
        .
      </p>
    </div>
  );
}

const STAGE_DOT: Record<string, string> = {
  belum: "border-batu bg-white",
  berjalan: "border-emas-ink bg-emas",
  selesai: "border-success bg-success",
};
const PAY_CHIP: Record<string, string> = {
  belum: "bg-pasir text-abu",
  ditagih: "bg-emas/25 text-[#5c4415]",
  lunas: "bg-[#dcefe2] text-[#1f5a35]",
};

function Card({
  title,
  children,
  className,
}: {
  title: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section className={cn("rounded-xl bg-white p-5 sm:p-6", className)}>
      <h2 className="text-lg font-normal text-arang">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

/** Galeri dokumentasi (FR-W2): foto & video bertanggal ambil, bisa disortir. */
function GalleryCard({ items }: { items: GaleriItem[] }) {
  const [urut, setUrut] = useState<Urut>("terbaru");
  const shown = sortGaleri(items, urut);
  // Komentar per media (FR-W4).
  const [comments, setComments] = useState<PublicComment[]>([]);
  const [open, setOpen] = useState("");
  useEffect(() => {
    if (items.length === 0) return;
    getPortalComments()
      .then(setComments)
      .catch(() => undefined);
  }, [items.length]);
  const counts = countByMedia(comments);
  const selected = items.find((g) => g.id === open);
  const labelOf = (g: GaleriItem) =>
    g.nama ||
    `${g.jenis === "video" ? "Video" : "Foto"} ${g.tanggal ? formatDate(g.tanggal) : ""}`.trim();
  return (
    <Card title="Galeri dokumentasi">
      {items.length === 0 ? (
        <p className="text-[0.9375rem] text-abu">Foto & video dokumentasi akan muncul di sini.</p>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="tabular text-sm text-abu" data-testid="galeri-counter">
              {galeriCounter(items)}
            </p>
            <SortToggle value={urut} onChange={setUrut} />
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
            {shown.map((g) => (
              <li key={g.id} data-testid="galeri-item">
                <figure>
                  {g.jenis === "video" ? (
                    <video
                      src={portalFileUrl(g.id)}
                      controls
                      playsInline
                      preload="metadata"
                      aria-label={`Video ${g.nama || "dokumentasi"}`}
                      className="aspect-[4/3] w-full rounded-lg bg-arang object-cover"
                    />
                  ) : (
                    <a
                      href={portalFileUrl(g.id)}
                      target="_blank"
                      rel="noreferrer"
                      className="block overflow-hidden rounded-lg bg-pasir"
                    >
                      <img
                        src={portalFileUrl(g.id, { w: 800 })}
                        alt={`Foto dokumentasi ${g.nama || formatDate(g.tanggal)}`}
                        loading="lazy"
                        className="aspect-[4/3] w-full object-cover transition-transform hover:scale-[1.03]"
                      />
                    </a>
                  )}
                  <figcaption className="mt-1.5">
                    <span className="block font-mono text-xs text-arang">
                      {g.tanggal ? formatDate(g.tanggal) : "Tanggal tidak diketahui"}
                    </span>
                    {g.nama && (
                      <span className="block truncate text-xs text-abu" title={g.nama}>
                        {g.nama}
                      </span>
                    )}
                  </figcaption>
                  <button
                    type="button"
                    aria-expanded={open === g.id}
                    aria-label={`Komentar ${labelOf(g)}`}
                    onClick={() => setOpen(open === g.id ? "" : g.id)}
                    className={cn(
                      "mt-1 inline-flex items-center gap-1.5 text-xs underline-offset-4 hover:underline",
                      open === g.id ? "text-arang" : "text-emas-ink",
                    )}
                  >
                    <MessageSquare className="h-3.5 w-3.5" aria-hidden />
                    Komentar{counts[g.id] ? ` (${counts[g.id]})` : ""}
                  </button>
                </figure>
              </li>
            ))}
          </ul>
          {selected && (
            <section
              aria-label={`Komentar untuk ${labelOf(selected)}`}
              className="mt-5 border-t border-batu pt-5"
            >
              <div className="mb-3 flex items-center justify-between gap-3">
                <h3 className="min-w-0 truncate text-[1.0625rem] text-arang">
                  Komentar · {labelOf(selected)}
                </h3>
                <button
                  type="button"
                  aria-label="Tutup komentar"
                  onClick={() => setOpen("")}
                  className="rounded-md p-2 hover:bg-pasir"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <MediaComments
                mediaId={selected.id}
                comments={comments}
                onPost={async ({ isi, file, parentId }) => {
                  const c = await postCommentTo(
                    "/api/portal/comments",
                    { mediaId: selected.id, isi, parentId },
                    file,
                  );
                  setComments((xs) => [...xs, c]);
                  return c;
                }}
              />
            </section>
          )}
        </>
      )}
    </Card>
  );
}

/**
 * Tur virtual 360° (FR-W3). Pannellum baru diunduh saat "Buka tur" ditekan, jadi
 * halaman tetap ringan bagi klien yang tidak membukanya.
 */
function TourCard({ ruang }: { ruang: TurRuang[] }) {
  const tampil = ruang.filter((r) => r.versi.length > 0);
  const [open, setOpen] = useState(false);
  const [scene, setScene] = useState(tampil[0]?.id ?? "");
  const [pilihan, setPilihan] = useState<Record<string, string>>({});
  if (tampil.length === 0) return null;
  const aktif = tampil.find((r) => r.id === scene) ?? tampil[0]!;
  const versi = versiAktif(aktif, pilihan);

  return (
    <Card title="Tur virtual 360°">
      <p className="text-[0.9375rem] text-beton">
        Lihat kondisi {tampil.length} ruangan dari segala arah. Seret untuk melihat sekeliling, klik
        titik navigasi untuk pindah ruangan.
      </p>
      {!open ? (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-md bg-arang px-5 text-sm font-medium text-kapur hover:bg-beton"
        >
          <Rotate3d className="h-4 w-4" aria-hidden />
          Buka tur 360°
        </button>
      ) : (
        <div className="mt-4">
          <div role="group" aria-label="Pilih ruangan" className="flex flex-wrap gap-2">
            {tampil.map((r) => (
              <button
                key={r.id}
                type="button"
                aria-pressed={r.id === aktif.id}
                onClick={() => setScene(r.id)}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm transition-colors",
                  r.id === aktif.id
                    ? "border-arang bg-arang text-kapur"
                    : "border-batu bg-white text-beton hover:border-abu",
                )}
              >
                {r.nama}
              </button>
            ))}
          </div>
          <TourViewer
            className="mt-3 aspect-[4/3] sm:aspect-video"
            ruang={tampil}
            pilihan={pilihan}
            scene={aktif.id}
            onSceneChange={setScene}
          />
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-abu" data-testid="tur-keterangan">
              {aktif.nama} · {versi?.milestone}
              {versi?.tanggal ? ` · ${formatDate(versi.tanggal)}` : ""}
            </p>
            {aktif.versi.length > 1 && (
              <label className="flex items-center gap-2 text-sm text-beton">
                Milestone
                <select
                  value={versi?.id ?? ""}
                  onChange={(e) => setPilihan((x) => ({ ...x, [aktif.id]: e.target.value }))}
                  className="h-10 rounded-md border border-batu bg-white px-3 text-sm text-arang"
                >
                  {[...aktif.versi].reverse().map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.milestone}
                      {v.tanggal ? ` (${formatDate(v.tanggal)})` : ""}
                    </option>
                  ))}
                </select>
              </label>
            )}
          </div>
        </div>
      )}
    </Card>
  );
}

function Dashboard({ p }: { p: PortalView }) {
  const paid = p.termin.filter((t) => t.status === "lunas");
  const paidTotal = paid.reduce((s, t) => s + t.nominal, 0);
  const reports = [...p.laporan].sort((a, b) => b.tanggal.localeCompare(a.tanggal));

  return (
    <div>
      {/* Ringkasan */}
      <section className="rounded-xl bg-[#2b2a27] p-6 text-kapur sm:p-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="font-mono text-sm text-kapur/70">Halo, {p.namaKlien}</p>
            <h1 className="mt-2 text-[1.875rem] font-normal uppercase leading-[1.05] tracking-[-0.02em] sm:text-[2.5rem]">
              {p.judul}
            </h1>
            {p.lokasi && (
              <p className="mt-3 flex items-center gap-2 text-sm text-kapur/75">
                <MapPin className="h-4 w-4" aria-hidden /> {p.lokasi}
              </p>
            )}
          </div>
          <span className="self-start rounded-full bg-emas px-4 py-1.5 text-sm font-medium text-arang lg:self-auto">
            {PROJECT_STATUS_LABEL[p.status]}
          </span>
        </div>

        <div className="mt-8">
          <div className="flex items-baseline justify-between">
            <span className="text-sm text-kapur/70">Progres fisik</span>
            <span
              className="tabular text-[2.5rem] font-normal leading-none tracking-[-0.03em]"
              data-testid="progres-proyek"
            >
              {formatPersen(p.progres)}%
            </span>
          </div>
          <div
            className="mt-3 h-3 overflow-hidden rounded-full bg-kapur/15"
            role="progressbar"
            aria-valuenow={p.progres}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label="Progres proyek"
          >
            <div className="h-full rounded-full bg-emas" style={{ width: `${p.progres}%` }} />
          </div>
        </div>

        <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-kapur/15 pt-6 sm:grid-cols-4">
          {[
            ["Mulai", formatDate(p.mulai, true)],
            ["Target selesai", formatDate(p.target, true)],
            ["Nilai kontrak", p.nilaiKontrak ? formatRupiah(p.nilaiKontrak) : "–"],
            ["Diperbarui", formatDate(p.updatedAt.slice(0, 10), true)],
          ].map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-kapur/60">{k}</dt>
              <dd className="tabular mt-1 text-[0.9375rem]">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1.5fr_1fr] lg:items-start">
        <div className="space-y-6">
          {/* Laporan progres */}
          <Card title="Laporan progres">
            {reports.length === 0 ? (
              <p className="text-[0.9375rem] text-abu">Laporan pertama akan muncul di sini.</p>
            ) : (
              <ol className="space-y-8">
                {reports.map((l) => (
                  <li key={l.id} className="border-t border-batu pt-5 first:border-0 first:pt-0">
                    <p className="flex items-center gap-2 font-mono text-sm text-abu">
                      <CalendarDays className="h-4 w-4" aria-hidden /> {formatDate(l.tanggal, true)}
                    </p>
                    <h3 className="mt-1 text-[1.0625rem] text-arang">{l.judul}</h3>
                    {l.catatan && (
                      <p className="mt-2 whitespace-pre-line text-[0.9375rem] leading-relaxed text-beton">
                        {l.catatan}
                      </p>
                    )}
                    {l.foto.length > 0 && (
                      <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                        {l.foto.map((id) => (
                          <a
                            key={id}
                            href={portalFileUrl(id)}
                            target="_blank"
                            rel="noreferrer"
                            className="block overflow-hidden rounded-lg bg-pasir"
                          >
                            <img
                              src={portalFileUrl(id, { w: 800 })}
                              alt={`Foto laporan ${l.judul}`}
                              loading="lazy"
                              className="aspect-[4/3] w-full object-cover transition-transform hover:scale-[1.03]"
                            />
                          </a>
                        ))}
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            )}
          </Card>

          <GalleryCard items={p.galeri} />
          <TourCard ruang={p.tur.ruang} />
        </div>

        <div className="space-y-6">
          {p.pekerjaan.length > 0 && (
            <Card title="Progres per pekerjaan">
              <p className="text-sm text-abu">
                Persen proyek dihitung dari bobot tiap pekerjaan dan sub-pekerjaan yang selesai.
              </p>
              <ul className="mt-3">
                {p.pekerjaan.map((w) => {
                  const pct = persenPekerjaan(w);
                  return (
                    <li key={w.id} className="border-t border-batu py-3">
                      <details className="group">
                        <summary className="cursor-pointer list-none">
                          <div className="flex items-baseline justify-between gap-3">
                            <span className="min-w-0 text-[0.9375rem] text-arang">{w.nama}</span>
                            <span className="tabular shrink-0 text-[0.9375rem] text-arang">
                              {formatPersen(pct)}%
                            </span>
                          </div>
                          <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-pasir">
                            <div className="h-full bg-emas" style={{ width: `${pct}%` }} />
                          </div>
                          <p className="tabular mt-1.5 text-xs text-abu">
                            Bobot {formatPersen(w.bobot)}% dari proyek ·{" "}
                            {w.sub.filter((x) => x.selesai).length}/{w.sub.length} selesai
                            <span className="ml-1 group-open:hidden">· lihat rincian</span>
                          </p>
                        </summary>
                        <ul className="mt-3 space-y-2">
                          {w.sub.map((x) => (
                            <li key={x.id} className="flex items-start gap-2 text-sm">
                              {x.selesai ? (
                                <Check
                                  className="mt-0.5 h-4 w-4 shrink-0 text-emas-ink"
                                  aria-label="Selesai"
                                />
                              ) : (
                                <Circle
                                  className="mt-0.5 h-4 w-4 shrink-0 text-batu"
                                  aria-label="Belum"
                                />
                              )}
                              <span
                                className={cn(
                                  "min-w-0 flex-1",
                                  x.selesai ? "text-arang" : "text-abu",
                                )}
                              >
                                {x.nama}
                              </span>
                              <span className="tabular shrink-0 text-xs text-abu">
                                {formatPersen(x.bobot)}%
                              </span>
                            </li>
                          ))}
                        </ul>
                      </details>
                    </li>
                  );
                })}
              </ul>
            </Card>
          )}

          <Card title="Tahapan pekerjaan">
            {p.tahapan.length === 0 ? (
              <p className="text-[0.9375rem] text-abu">Jadwal tahapan akan diisi tim kami.</p>
            ) : (
              <ol className="relative">
                {p.tahapan.map((t, i) => (
                  <li key={i} className="relative flex gap-3 pb-4 last:pb-0">
                    {i < p.tahapan.length - 1 && (
                      <span
                        aria-hidden
                        className="absolute left-[0.4375rem] top-5 h-full w-px bg-batu"
                      />
                    )}
                    <span
                      aria-hidden
                      className={cn(
                        "relative mt-1 h-4 w-4 shrink-0 rounded-full border-2",
                        STAGE_DOT[t.status],
                      )}
                    />
                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          "text-[0.9375rem]",
                          t.status === "belum" ? "text-abu" : "text-arang",
                        )}
                      >
                        {t.nama}
                      </p>
                      <p className="text-xs text-abu">
                        {STAGE_STATUS_LABEL[t.status]}
                        {t.tanggal ? ` · ${formatDate(t.tanggal)}` : ""}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Card>

          <Card title="Termin pembayaran">
            {p.termin.length === 0 ? (
              <p className="text-[0.9375rem] text-abu">Rincian termin mengikuti SPK.</p>
            ) : (
              <>
                <p className="tabular text-sm text-abu">
                  {paid.length} dari {p.termin.length} termin lunas · {formatRupiah(paidTotal)}
                </p>
                <ul className="mt-3">
                  {p.termin.map((t, i) => (
                    <li
                      key={i}
                      className="flex items-start justify-between gap-3 border-t border-batu py-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[0.9375rem] text-arang">{t.label}</p>
                        <p className="tabular text-sm text-beton">
                          {formatRupiah(t.nominal)}
                          {t.tanggal ? ` · ${formatDate(t.tanggal)}` : ""}
                        </p>
                      </div>
                      <span
                        className={cn(
                          "shrink-0 rounded-full px-2.5 py-1 text-xs font-medium",
                          PAY_CHIP[t.status],
                        )}
                      >
                        {PAY_STATUS_LABEL[t.status]}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </Card>

          <Card title="Dokumen">
            {p.dokumen.length === 0 ? (
              <p className="text-[0.9375rem] text-abu">
                RAB, SPK, dan gambar kerja akan tersedia di sini.
              </p>
            ) : (
              <ul>
                {p.dokumen.map((d) => (
                  <li
                    key={d.id}
                    className="flex items-center gap-3 border-t border-batu py-3 first:border-0 first:pt-0"
                  >
                    <FileText className="h-5 w-5 shrink-0 text-emas-ink" aria-hidden />
                    <div className="min-w-0 flex-1">
                      <a
                        href={portalFileUrl(d.id)}
                        target="_blank"
                        rel="noreferrer"
                        className="block truncate text-[0.9375rem] text-arang hover:underline"
                      >
                        {d.nama}
                      </a>
                      <p className="text-xs text-abu">{d.jenis}</p>
                    </div>
                    <a
                      href={portalFileUrl(d.id, { download: true })}
                      aria-label={`Unduh ${d.nama}`}
                      className="grid h-10 w-10 shrink-0 place-items-center rounded-md hover:bg-pasir"
                    >
                      <Download className="h-4 w-4 text-beton" />
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <a
            href={waLink(`proyek "${p.judul}"`)}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-xl bg-pasir p-5 text-arang hover:bg-batu"
          >
            <WhatsAppIcon className="h-6 w-6 shrink-0 text-whatsapp" />
            <span>
              <span className="block text-[0.9375rem]">Ada pertanyaan soal proyek?</span>
              <span className="block text-sm text-abu">Chat tim Nandara Build</span>
            </span>
          </a>
        </div>
      </div>
    </div>
  );
}
