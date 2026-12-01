import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import { useReducedMotion } from "motion/react";

import { ArticleCard } from "@/components/site/article-card";
import { Estimator } from "@/components/site/estimator";
import { FaqList } from "@/components/site/faq";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Reveal } from "@/components/site/reveal";
import { TaglineReveal } from "@/components/site/tagline-reveal";
import { HERO_VIDEO, IMAGES, type ResponsiveImage } from "@/content/images";
import { CONTACT, REASONS, SERVICES, SITE, waLink } from "@/content/site";
import {
  coverImage,
  mediaUrl,
  type Article,
  type Project,
  type Testimonial,
} from "@/lib/content-types";
import {
  getPricing,
  getPublishedArticles,
  getPublishedProjects,
  getPublishedTestimonials,
} from "@/lib/content.functions";
import type { PricingSettings } from "@/lib/pricing";
import { faqJsonLd } from "@/lib/seo";

const TITLE = `${SITE.name} | Kontraktor Bangun & Renovasi Rumah Jawa Timur`;

const businessJsonLd = {
  "@context": "https://schema.org",
  "@type": "GeneralContractor",
  name: SITE.name,
  slogan: SITE.tagline,
  description: SITE.description,
  telephone: `+${CONTACT.whatsappIntl}`,
  areaServed: { "@type": "AdministrativeArea", name: "Jawa Timur" },
  sameAs: [CONTACT.instagram.url],
};

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: SITE.description },
      { property: "og:title", content: TITLE },
      {
        property: "og:description",
        content: "RAB rinci dan SPK resmi sudah Anda pegang sebelum membayar DP. Survei gratis.",
      },
    ],
    scripts: [
      { type: "application/ld+json", children: JSON.stringify(businessJsonLd) },
      { type: "application/ld+json", children: JSON.stringify(faqJsonLd()) },
    ],
  }),
  loader: async () => {
    const [projects, testimonials, pricing, articles] = await Promise.all([
      getPublishedProjects(),
      getPublishedTestimonials(),
      getPricing(),
      getPublishedArticles(),
    ]);
    return { projects, testimonials, pricing, articles };
  },
  component: Index,
});

function Photo({
  image,
  alt = "",
  sizes,
  className,
  priority = false,
}: {
  image: ResponsiveImage;
  alt?: string;
  sizes: string;
  className?: string;
  priority?: boolean;
}) {
  return (
    <img
      src={image.src}
      srcSet={image.srcSet}
      sizes={sizes}
      alt={alt}
      width={image.width}
      height={image.height}
      loading={priority ? "eager" : "lazy"}
      {...(priority ? { fetchPriority: "high" as const } : {})}
      className={className}
    />
  );
}

/**
 * Media latar hero (design.md §16.3): banner video buatan pemilik, dua sumber
 * responsif (9:16 HP / 16:9 desktop). Poster & fallback reduced-motion = foto hero.
 */
function HeroMedia() {
  const reduce = useReducedMotion();
  if (reduce) {
    return (
      <Photo
        image={IMAGES.heroVilla}
        alt="Fasad rumah modern hasil pembangunan Nandara Build"
        sizes="(min-width: 1320px) 1280px, 96vw"
        priority
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />
    );
  }
  return (
    <video
      aria-hidden
      className="absolute inset-0 -z-10 h-full w-full object-cover"
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      poster={IMAGES.heroVilla.src}
    >
      <source src={HERO_VIDEO.mobile} media="(max-width: 639px)" type="video/mp4" />
      <source src={HERO_VIDEO.desktop} type="video/mp4" />
    </video>
  );
}

/* ── 1. Hero (DNA Steevlp): foto cerah tajam, pill badge, CTA pill putih + lingkaran emas, kartu mini pantau ── */
function Hero() {
  return (
    <section id="home" data-shadcn="homepage-v16" className="px-3 pb-16 pt-3 sm:px-5 lg:pb-20">
      <div className="relative">
        <div className="relative isolate flex min-h-[540px] flex-col justify-end overflow-hidden rounded-[24px] bg-arang sm:min-h-[620px] lg:min-h-[680px]">
          <HeroMedia />
          {/* Foto dibiarkan cerah: hanya sudut bawah-kiri diberi teduh lembut seperlunya untuk keterbacaan judul */}
          <div
            aria-hidden
            className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_bottom_left,rgb(28_26_23/0.64)_0%,rgb(28_26_23/0.22)_48%,rgb(28_26_23/0)_78%)]"
          />

          <div className="flex flex-col gap-8 p-6 pb-24 sm:p-10 sm:pb-24 md:p-14 md:pb-24 lg:pb-14">
            <div className="max-w-[560px]">
              <Link to="/proses" className="inline-flex">
                <Badge variant="photo" className="px-3.5 py-1.5 text-xs hover:bg-kapur">
                  Survei gratis Jawa Timur
                  <span aria-hidden className="text-emas-ink">
                    →
                  </span>
                </Badge>
              </Link>

              <h1 className="heading-1 mt-4 text-white">
                Bangun &amp; Renovasi
                <br />
                Rumah Tanpa Repot
              </h1>

              <p className="body-3 mt-4 max-w-[440px] text-white/85">
                Desain, RAB rinci, dan SPK resmi sudah di tangan Anda sebelum membayar DP.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button
                  asChild
                  variant="pillWhite"
                  className="justify-between gap-5 py-1.5 pl-6 pr-1.5 text-sm"
                >
                  <a href={waLink("konsultasi dan survei gratis")} target="_blank" rel="noreferrer">
                    <span>Konsultasi Gratis</span>
                    <span
                      aria-hidden
                      className="grid h-9 w-9 place-items-center rounded-full bg-emas text-arang"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </span>
                  </a>
                </Button>

                <Button asChild variant="pillOutlineDark" className="px-5 text-sm">
                  <Link to="/portofolio">Lihat Portofolio</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Kartu mini /pantau menimpa tepi bawah hero (DNA Steevlp: kartu melayang di tepi panel) */}
        <Link
          to="/pantau"
          className="relative z-10 mx-2 -mt-[52px] flex items-center gap-3.5 rounded-2xl bg-white p-2.5 pr-4 text-arang shadow-[var(--shadow-card)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 sm:mx-6 lg:absolute lg:bottom-0 lg:right-12 lg:mx-0 lg:mt-0 lg:w-[300px] lg:translate-y-1/2 lg:hover:-translate-y-[calc(50%-0.25rem)]"
        >
          <div className="flex-1 pl-1.5 lg:w-[152px] lg:flex-none">
            <p className="font-mono text-[11px] font-medium text-emas-ink">PORTAL KLIEN</p>
            <p className="mt-1 text-xs font-medium leading-snug text-beton">
              Pantau progres &amp; foto lapangan langsung dari HP.
            </p>
          </div>
          <div className="h-20 w-24 shrink-0 overflow-hidden rounded-xl bg-pasir">
            <Photo
              image={IMAGES.processSite}
              alt="Dokumentasi lapangan Nandara Build"
              sizes="120px"
              className="h-full w-full object-cover"
            />
          </div>
        </Link>
      </div>
    </section>
  );
}

/* ── 2. Strip 4 Angka Bersih di atas Putih/Kapur (DNA Steevlp) ── */
function KeyStats({ projectCount }: { projectCount: number }) {
  const stats = [
    { val: "Rp 0", desc: "Biaya survei lokasi dan konsultasi awal di Jawa Timur" },
    { val: "100%", desc: "Item pekerjaan tertulis rinci di RAB sebelum DP" },
    { val: "1 Harga", desc: "Nilai kontrak dikunci di SPK resmi, tanpa biaya siluman" },
    projectCount > 0
      ? { val: String(projectCount), desc: "Proyek nyata terdokumentasi di portofolio Nandara" }
      : { val: String(SERVICES.length), desc: "Layanan terpadu dari desain, RAB, sampai bangun" },
  ];

  return (
    <section aria-label="Angka komitmen Nandara Build" className="px-5 py-12 sm:px-8 md:py-16">
      <Reveal>
        <dl className="grid grid-cols-2 gap-y-8 md:grid-cols-4 md:divide-x md:divide-batu/70">
          {stats.map((s) => (
            <div key={s.val} className="px-3 text-center md:px-6">
              <dt className="sr-only">{s.desc}</dt>
              <dd className="tabular text-3xl font-semibold tracking-tight text-arang md:text-4xl">
                {s.val}
              </dd>
              <p className="mx-auto mt-2 max-w-[20ch] text-xs leading-relaxed text-abu">{s.desc}</p>
            </div>
          ))}
        </dl>
      </Reveal>
    </section>
  );
}

/* ── 3. Layanan: 3 Kartu Foto Cerah + Pill Tag Kiri Atas (DNA Steevlp) ── */
function ServicesSection() {
  return (
    <section id="layanan" className="scroll-mt-20 px-5 py-10 sm:px-8 md:py-16">
      <div className="mx-auto max-w-[560px] text-center">
        <h2 className="heading-3 text-arang">Kami Merancang, Menghitung, dan Membangun</h2>
        <p className="body-6 mt-3 text-abu">
          Satu tim yang menangani gambar kerja, RAB transparan, sampai serah terima kunci rumah
          Anda.
        </p>
      </div>

      <div className="mt-10 grid gap-4 md:grid-cols-3 md:gap-5">
        {SERVICES.map((s) => (
          <a
            key={s.name}
            href={waLink(s.waTopic)}
            target="_blank"
            rel="noreferrer"
            className="group relative flex aspect-[4/3] flex-col justify-between overflow-hidden rounded-[20px] bg-pasir p-4 md:aspect-[4/4.4] md:p-5"
          >
            <Photo
              image={s.image}
              alt={s.name}
              sizes="(min-width: 768px) 400px, 94vw"
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
            />
            {/* Foto atas dibiarkan CERAH, hanya 45% terbawah yang digelapkan halus untuk teks */}
            <div
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-3/5 bg-[linear-gradient(180deg,transparent_0%,rgb(28_26_23/0.86)_100%)]"
            />

            <Badge variant="photo" className="relative z-10">
              {s.short}
            </Badge>

            <div className="relative z-10">
              <h3 className="text-lg font-semibold leading-snug text-white">{s.name}</h3>
              <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-white/85">{s.body}</p>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}

/* ── 4. 1 Blok Gelap Sinematik di Tengah: Cara Kerja 4 Langkah + Foto Lapangan (DNA Steevlp) ── */
const WORKFLOW_STEPS = [
  {
    num: "01",
    title: "Konsultasi & Survei Gratis",
    summary: "Diskusi kebutuhan ruang dan anggaran, lalu tim kami mengukur lokasi tanpa biaya.",
    href: waLink("konsultasi dan survei gratis"),
  },
  {
    num: "02",
    title: "Desain, RAB Rinci & SPK Resmi",
    summary: "Gambar rancangan, merek material, dan harga terkunci sebelum Anda membayar DP.",
    href: "/proses#transparansi",
  },
  {
    num: "03",
    title: "Pengerjaan & Pantau Progres Online",
    summary: "Progres lapangan, foto harian, dan status termin bisa Anda pantau lewat /pantau.",
    href: "/pantau",
  },
  {
    num: "04",
    title: "Serah Terima Kunci & Garansi",
    summary: "Pengecekan bersama sesuai gambar kerja, serah kunci, dan garansi tertulis dimulai.",
    href: "/proses",
  },
] as const;

function DarkWorkflowBlock() {
  return (
    <section id="cara-kerja" className="scroll-mt-20 px-3 py-8 sm:px-5 md:py-12">
      <div className="overflow-hidden rounded-[24px] bg-arang px-5 py-12 text-kapur sm:px-10 md:px-14 md:py-16">
        <div className="mx-auto max-w-[540px] text-center">
          <h2 className="heading-3 text-kapur">Alur Kerja yang Rapi &amp; Bisa Diperiksa</h2>
          <p className="body-6 mt-3 text-kapur/70">
            Empat tahapan jelas dari obrolan pertama sampai rumah siap ditempati.
          </p>
        </div>

        <ol className="mt-10 divide-y divide-kapur/15 border-y border-kapur/15">
          {WORKFLOW_STEPS.map((step) => {
            const isExt = step.href.startsWith("http");
            const inner = (
              <div className="flex items-center justify-between gap-4 py-5">
                <div className="flex items-start gap-4 sm:items-center sm:gap-8">
                  <span className="font-mono text-xs font-medium text-emas">{step.num}</span>
                  <div>
                    <h3 className="text-base font-semibold text-kapur sm:text-lg">{step.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-kapur/65 sm:text-sm">
                      {step.summary}
                    </p>
                  </div>
                </div>
                <span
                  aria-hidden
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-kapur/25 text-kapur transition-colors group-hover:border-emas group-hover:bg-emas group-hover:text-arang"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </div>
            );

            return (
              <li key={step.num}>
                {isExt ? (
                  <a href={step.href} target="_blank" rel="noreferrer" className="group block">
                    {inner}
                  </a>
                ) : (
                  <Link to={step.href} className="group block">
                    {inner}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>

        {/* Foto lapangan cerah + kartu putih melayang di pojok kanan (persis Steevlp) */}
        <div className="relative mt-8 overflow-hidden rounded-2xl bg-beton">
          <Photo
            image={IMAGES.processSite}
            alt="Pelaksanaan konstruksi lapangan oleh tim Nandara Build"
            sizes="(min-width: 1280px) 1160px, 94vw"
            className="aspect-[16/10] w-full object-cover md:aspect-[21/9]"
          />
          <Card className="rounded-none border-0 p-4 shadow-none sm:p-5 md:absolute md:bottom-5 md:right-5 md:max-w-[300px] md:rounded-2xl md:p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.06em] text-emas-ink">
              Portal Pantau Klien
            </p>
            <p className="mt-1.5 text-sm font-semibold leading-snug text-arang">
              Pantau progres proyek tanpa harus bolak-balik ke lokasi
            </p>
            <Link
              to="/pantau"
              className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-emas-ink underline underline-offset-4"
            >
              Buka portal /pantau →
            </Link>
          </Card>
        </div>
      </div>
    </section>
  );
}

/* ── 5. Portofolio Pilihan Staggered Editorial (DNA Referensi 4 Interior) ── */
function FeaturedProjects({ projects }: { projects: Project[] }) {
  const fallbackShots = [
    {
      id: "f1",
      slug: "",
      image: IMAGES.heroVilla,
      title: "Pembangunan Rumah Tinggal",
      meta: "Konstruksi Baru · Jawa Timur",
    },
    {
      id: "f2",
      slug: "",
      image: IMAGES.interiorSpace,
      title: "Penataan Interior & Pencahayaan",
      meta: "Interior & Renovasi · Jawa Timur",
    },
    {
      id: "f3",
      slug: "",
      image: IMAGES.detailMaterial,
      title: "Detail Material & Fasad",
      meta: "Arsitektur · Jawa Timur",
    },
  ];

  const hasLive = projects.length > 0;

  return (
    <section id="portofolio" className="scroll-mt-20 py-12 md:py-20">
      <div className="px-5 text-center sm:px-8">
        <p className="text-xs font-medium tracking-[0.08em] text-abu">PORTOFOLIO</p>
        <h2 className="heading-3 mx-auto mt-2 max-w-[520px] text-arang">
          Proyek Nyata yang <span className="text-emas-ink">Mendefinisikan Kualitas Kami</span>
        </h2>
        <p className="body-6 mx-auto mt-3 max-w-[460px] text-abu">
          Dokumentasi asli rumah tinggal dan renovasi di Jawa Timur. Geser untuk melihat detailnya.
        </p>
      </div>

      {/* Di HP: horizontal swipe strip mulus; di Desktop: 3 kolom staggered ala Referensi 4 */}
      {hasLive ? (
        <div className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 sm:px-8 md:grid md:grid-cols-3 md:items-start md:gap-6 md:overflow-visible md:pb-0">
          {projects.slice(0, 3).map((project, idx) => {
            const cover = coverImage(project);
            const meta = [project.jenis, project.kota].filter(Boolean).join(" · ");
            return (
              <Link
                key={project.id}
                to="/portofolio/$slug"
                params={{ slug: project.slug }}
                className={[
                  "group block w-[80vw] shrink-0 snap-center sm:w-[60vw] md:w-auto",
                  idx === 1 ? "md:mt-0" : "md:mt-10",
                ].join(" ")}
              >
                <div className="relative overflow-hidden rounded-[20px] bg-pasir">
                  {cover ? (
                    cover.kind === "video" ? (
                      <>
                        <video
                          src={mediaUrl(cover.id)}
                          muted
                          loop
                          autoPlay
                          playsInline
                          preload="metadata"
                          aria-label={cover.alt || project.title}
                          className={[
                            "w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105",
                            idx === 1 ? "aspect-[4/5]" : "aspect-[4/4.5]",
                          ].join(" ")}
                        />
                        <span className="label-mono absolute left-3 top-3 rounded-full bg-arang/85 px-2.5 py-1 text-kapur">
                          Video
                        </span>
                      </>
                    ) : (
                      <img
                        src={mediaUrl(cover.id, 800)}
                        srcSet={`${mediaUrl(cover.id, 800)} 800w, ${mediaUrl(cover.id, 1200)} 1200w`}
                        sizes="(min-width: 768px) 32vw, 80vw"
                        alt={cover.alt || project.title}
                        loading="lazy"
                        className={[
                          "w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105",
                          idx === 1 ? "aspect-[4/5]" : "aspect-[4/4.5]",
                        ].join(" ")}
                      />
                    )
                  ) : (
                    <div className={idx === 1 ? "aspect-[4/5]" : "aspect-[4/4.5]"} />
                  )}
                </div>
                <h3 className="mt-3.5 text-base font-semibold text-arang group-hover:text-emas-ink">
                  {project.title}
                </h3>
                {meta ? <p className="mt-0.5 text-xs text-abu">{meta}</p> : null}
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 sm:px-8 md:grid md:grid-cols-3 md:items-start md:gap-6 md:overflow-visible md:pb-0">
          {fallbackShots.map((shot, idx) => (
            <Link
              key={shot.id}
              to="/portofolio"
              className={[
                "group block w-[80vw] shrink-0 snap-center sm:w-[60vw] md:w-auto",
                idx === 1 ? "md:mt-0" : "md:mt-10",
              ].join(" ")}
            >
              <div className="overflow-hidden rounded-[20px] bg-pasir">
                <Photo
                  image={shot.image}
                  alt={shot.title}
                  sizes="(min-width: 768px) 32vw, 80vw"
                  className={[
                    "w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105",
                    idx === 1 ? "aspect-[4/5]" : "aspect-[4/4.5]",
                  ].join(" ")}
                />
              </div>
              <h3 className="mt-3.5 text-base font-semibold text-arang group-hover:text-emas-ink">
                {shot.title}
              </h3>
              <p className="mt-0.5 text-xs text-abu">{shot.meta}</p>
            </Link>
          ))}
        </div>
      )}

      <div className="mt-8 text-center">
        <Button asChild variant="pillOutlineLight">
          <a href="/portofolio">Lihat Semua Proyek</a>
        </Button>
      </div>
    </section>
  );
}

/* ── 6. Keunggulan Editorial Split (DNA Referensi 4 "Warm Words" layout: foto kiri + konten bersih kanan) ── */
function WhyUsAndTestimonials({ items }: { items: Testimonial[] }) {
  const firstQuote = items[0];
  return (
    <section id="keunggulan" className="scroll-mt-20 px-5 py-12 sm:px-8 md:py-20">
      <div className="mx-auto max-w-[540px] text-center">
        <p className="text-xs font-medium tracking-[0.08em] text-abu">KENAPA NANDARA</p>
        <h2 className="heading-3 mt-2 text-arang">
          Kerja Tertulis, <span className="text-emas-ink">Bukan Sekadar Janji</span>
        </h2>
      </div>

      <div id="testimoni" className="scroll-mt-24">
        <div className="mt-10 grid gap-8 md:grid-cols-[0.95fr_1.05fr] md:items-center md:gap-14">
          <div className="overflow-hidden rounded-[24px] bg-pasir">
            <Photo
              image={IMAGES.detailMaterial}
              alt="Detail pengerjaan konstruksi dan material Nandara Build"
              sizes="(min-width: 768px) 46vw, 94vw"
              className="aspect-[4/3] w-full object-cover md:aspect-[4/4.2]"
            />
          </div>

          <div>
            {firstQuote ? (
              <div className="mb-8 border-b border-batu/70 pb-6">
                <blockquote className="text-lg font-medium leading-relaxed text-arang">
                  “{firstQuote.kutipan}”
                </blockquote>
                <p className="mt-3 text-xs font-medium text-abu">
                  {[firstQuote.nama, firstQuote.kota].filter(Boolean).join(", ")}
                  {firstQuote.proyek ? ` · ${firstQuote.proyek}` : ""}
                </p>
              </div>
            ) : null}

            <ul className="divide-y divide-batu/65">
              {REASONS.map((r) => (
                <li key={r.title} className="py-3.5 first:pt-0 last:pb-0">
                  <p className="text-sm font-semibold text-arang">{r.title}</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-abu">{r.body}</p>
                </li>
              ))}
            </ul>

            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild variant="pillGold">
                <a href={waLink("konsultasi dan survei gratis")} target="_blank" rel="noreferrer">
                  Jadwalkan Survei Gratis
                </a>
              </Button>
              <Button asChild variant="pillOutlineLight">
                <a href="/proses">Pelajari Isi SPK</a>
              </Button>
            </div>
          </div>
        </div>

        {/* Testimoni lain yang terbit tampil sebagai strip kutipan tenang di bawah split */}
        {items.length > 1 ? (
          <div className="mt-10 grid gap-6 border-t border-batu/70 pt-8 sm:grid-cols-2 lg:grid-cols-3">
            {items.slice(1).map((t) => (
              <figure key={t.id}>
                <blockquote className="text-sm font-medium leading-relaxed text-arang">
                  “{t.kutipan}”
                </blockquote>
                <figcaption className="mt-2 text-xs text-abu">
                  {[t.nama, t.kota].filter(Boolean).join(", ")}
                  {t.proyek ? ` · ${t.proyek}` : ""}
                </figcaption>
              </figure>
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
}

/* ── 7. Kalkulator Estimasi + Artikel + FAQ ── */
function EstimateAndFaq({ pricing, articles }: { pricing: PricingSettings; articles: Article[] }) {
  return (
    <>
      <section id="estimasi" className="scroll-mt-20 px-5 py-12 sm:px-8 md:py-16">
        <div className="max-w-[560px]">
          <p className="text-xs font-medium tracking-[0.08em] text-abu">ESTIMASI AWAL</p>
          <h2 className="heading-3 mt-2 text-arang">
            Hitung Perkiraan <span className="text-emas-ink">Biaya Bangun</span>
          </h2>
          <p className="body-6 mt-2 text-abu">
            Gambaran awal berdasarkan kisaran pasar. Angka pasti keluar dari RAB setelah survei
            gratis.
          </p>
        </div>
        <div className="mt-8">
          <Estimator pricing={pricing} />
        </div>
      </section>

      {articles.length > 0 ? (
        <section id="artikel" className="scroll-mt-20 px-5 py-12 sm:px-8 md:py-16">
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <h2 className="heading-3 text-arang">
              Panduan Sebelum <span className="text-emas-ink">Membangun</span>
            </h2>
            <Button asChild variant="pillOutlineLight" className="self-start md:self-auto">
              <a href="/artikel">Semua Artikel</a>
            </Button>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {articles.slice(0, 3).map((a) => (
              <ArticleCard key={a.id} article={a} />
            ))}
          </div>
        </section>
      ) : null}

      <section id="faq" className="scroll-mt-20 px-5 py-12 sm:px-8 md:py-16">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-start lg:gap-14">
          <div>
            <p className="text-xs font-medium tracking-[0.08em] text-abu">TANYA JAWAB</p>
            <h2 className="heading-3 mt-2 text-arang">
              Pertanyaan yang <span className="text-emas-ink">Sering Ditanyakan</span>
            </h2>
          </div>
          <FaqList />
        </div>
      </section>
    </>
  );
}

function Index() {
  const { projects, testimonials, pricing, articles } = Route.useLoaderData();
  return (
    <>
      <Hero />
      <KeyStats projectCount={projects.length} />
      <ServicesSection />
      <DarkWorkflowBlock />
      <TaglineReveal />
      <FeaturedProjects projects={projects} />
      <WhyUsAndTestimonials items={testimonials} />
      <EstimateAndFaq pricing={pricing} articles={articles} />
    </>
  );
}
