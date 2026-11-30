import { Link, createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight, Check, X } from "lucide-react";

import { ArticleCard } from "@/components/site/article-card";
import { Estimator } from "@/components/site/estimator";
import { FaqList } from "@/components/site/faq";
import {
  ArchitecturalCard,
  DisplayHeading,
  DraftingRule,
  GhostButton,
  GoldButton,
  OutlineButton,
  Section,
  StatStrip,
  TextLink,
  type StatItem,
} from "@/components/site/nandara";
import { IMAGES, type ResponsiveImage } from "@/content/images";
import { CONTACT, HERO_POINTS, REASONS, SERVICES, SITE, waLink } from "@/content/site";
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

/* ── 1. Hero full-bleed foto proyek asli, headline display uppercase + 1 aksen emas, dual CTA ── */
function Hero() {
  return (
    <section
      id="home"
      className="relative isolate flex min-h-[620px] flex-col justify-between overflow-hidden bg-arang md:min-h-[min(88vh,820px)]"
    >
      <Photo
        image={IMAGES.heroVilla}
        alt="Fasad rumah modern hasil pembangunan Nandara Build"
        sizes="100vw"
        priority
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgb(28_26_23/0.9)_0%,rgb(28_26_23/0.68)_52%,rgb(28_26_23/0.3)_100%)]" />

      <div className="w-full px-5 pb-12 pt-20 sm:px-8 md:pb-16 md:pt-28">
        <div className="flex items-center gap-3">
          <span aria-hidden className="h-[2px] w-8 bg-emas" />
          <span className="label-mono text-emas">Kontraktor Rumah Tinggal · Jawa Timur</span>
        </div>

        <h1 className="type-display-hero mt-5 max-w-[14ch] text-kapur">
          Bangun &amp; Renovasi <span className="text-emas">Tanpa Repot</span>
        </h1>

        <p className="type-body-lead mt-6 max-w-[36rem] text-kapur/90">
          Desain, RAB rinci, dan SPK resmi sudah di tangan Anda sebelum membayar DP. Survei gratis.
        </p>

        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
          <GoldButton href={waLink("konsultasi & survei gratis")}>Konsultasi Gratis</GoldButton>
          <GhostButton href="/portofolio">Lihat Portofolio</GhostButton>
        </div>
      </div>

      {/* Strip jaminan faktual di kaki hero */}
      <div className="border-t border-kapur/20 bg-arang/90">
        <ul className="grid divide-y divide-kapur/15 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
          {HERO_POINTS.map((point) => {
            const Icon = point.icon;
            return (
              <li key={point.title} className="flex items-center gap-3.5 px-5 py-4 sm:px-8">
                <Icon className="h-5 w-5 shrink-0 text-emas" strokeWidth={1.75} aria-hidden />
                <div className="min-w-0">
                  <p className="text-sm font-bold uppercase tracking-[0.04em] text-kapur">
                    {point.title}
                  </p>
                  <p className="text-xs text-kapur/75">{point.body}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ── 2. Strip statistik angka raksasa (StatStrip) — hanya angka nyata dari repo/kebijakan ── */
function KeyStats({ projectCount }: { projectCount: number }) {
  const items: StatItem[] = [
    {
      value: "Rp 0",
      label: "Biaya survei lokasi",
      note: "Konsultasi & ukur lokasi tanpa kewajiban lanjut",
    },
    {
      value: "100%",
      label: "Item tertulis di RAB",
      note: "Volume & harga satuan rinci sebelum membayar DP",
    },
    {
      value: "1",
      unit: "Harga",
      label: "Dikunci di SPK resmi",
      note: "Tidak berubah tanpa persetujuan tertulis Anda",
    },
    projectCount > 0
      ? {
          value: String(projectCount),
          unit: "Proyek",
          label: "Portofolio terbit",
          note: "Dokumentasi pekerjaan asli Nandara Build",
        }
      : {
          value: String(SERVICES.length),
          unit: "Layanan",
          label: "Satu atap terpadu",
          note: "Arsitektur, perencanaan RAB, dan konstruksi",
        },
  ];

  return (
    <section aria-label="Angka komitmen Nandara Build" className="bg-arang">
      <StatStrip items={items} tone="dark" columns={4} className="border-t-0" />
    </section>
  );
}

/* ── 3. Grid layanan bersudut tegas ── */
function ServicesSection() {
  return (
    <Section id="layanan" className="bg-kapur">
      <DraftingRule label="Layanan Utama" meta="Arsitektur · RAB · Konstruksi" />

      <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <DisplayHeading as="h2" size="section">
            Satu Tim Dari Gambar Kerja Hingga Kunci Rumah
          </DisplayHeading>
          <p className="type-body-lead mt-4 text-beton">
            Seluruh tahap desain, perhitungan anggaran, dan pengerjaan lapangan ditangani satu
            tanggung jawab agar hasil sesuai rencana.
          </p>
        </div>
        <OutlineButton href="/layanan" className="shrink-0 self-start md:self-auto">
          Lihat Semua Layanan
        </OutlineButton>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {SERVICES.map((s) => (
          <ArchitecturalCard
            key={s.name}
            as="article"
            tone="light"
            accentEdge="top"
            accentColor="emas"
            padding="none"
            interactive
            className="flex flex-col overflow-hidden bg-white"
          >
            <div className="relative overflow-hidden border-b border-garis bg-pasir">
              <Photo
                image={s.image}
                alt={s.name}
                sizes="(min-width: 768px) 380px, 95vw"
                className="aspect-[4/3] w-full object-cover transition-transform duration-300 hover:scale-[1.03]"
              />
              <span className="label-mono absolute bottom-0 left-0 bg-arang px-3.5 py-2 text-emas">
                {s.short}
              </span>
            </div>

            <div className="flex flex-1 flex-col p-6">
              <h3 className="type-card-title text-arang">{s.name}</h3>
              <p className="mt-3 flex-1 text-[0.9375rem] leading-relaxed text-beton">{s.body}</p>
              <div className="mt-5 border-t border-garis pt-4">
                <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.06em] text-emas-ink">
                  <Check className="h-4 w-4 shrink-0" aria-hidden />
                  <span>{s.deliverable}</span>
                </p>
                <TextLink href={waLink(s.waTopic)} className="mt-3">
                  Tanya layanan ini
                </TextLink>
              </div>
            </div>
          </ArchitecturalCard>
        ))}
      </div>
    </Section>
  );
}

/* ── 4. Cara Kerja 4 langkah (DNA Arsitag): Konsultasi → RAB & Penawaran → Pantau Progres → Serah Terima ── */
const WORKFLOW_STEPS = [
  {
    num: "01",
    title: "Konsultasi",
    body: "Diskusikan kebutuhan ruang, kondisi bangunan, dan rencana anggaran lewat WhatsApp. Dilanjutkan survei lokasi gratis tanpa kewajiban.",
    cta: { label: "Chat WhatsApp", href: waLink("konsultasi & survei gratis") },
    deliverable: "Survei & ukur lokasi gratis",
  },
  {
    num: "02",
    title: "RAB & Penawaran",
    body: "Anda menerima gambar rancangan, spesifikasi merek material, dan rincian biaya per item pekerjaan sebelum membayar DP.",
    cta: { label: "Lihat contoh RAB", href: "/proses#transparansi" },
    deliverable: "Gambar kerja + RAB rinci",
  },
  {
    num: "03",
    title: "Pantau Progres",
    body: "Harga dikunci di SPK resmi dan pembayaran mengikuti termin. Perkembangan pekerjaan dan foto lapangan dapat dipantau langsung secara online.",
    cta: { label: "Buka Portal Pantau", href: "/pantau" },
    deliverable: "Akses portal /pantau klien",
  },
  {
    num: "04",
    title: "Serah Terima",
    body: "Pengecekan bersama seluruh hasil pekerjaan sesuai gambar kerja, penyerahan kunci, dan masa garansi tertulis dimulai.",
    cta: { label: "Lihat proses lengkap", href: "/proses" },
    deliverable: "Berita acara + garansi SPK",
  },
] as const;

function HowItWorks() {
  return (
    <Section id="cara-kerja" className="bg-pasir">
      <DraftingRule label="Cara Kerja" meta="4 Tahap Terukur" />

      <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <DisplayHeading as="h2" size="section">
            Empat Langkah Jelas Tanpa Biaya Tersembunyi
          </DisplayHeading>
          <p className="type-body-lead mt-4 text-beton">
            Setiap tahap memiliki dokumen tertulis dan progres yang bisa Anda periksa sendiri dari
            awal hingga kunci diserahkan.
          </p>
        </div>
        <OutlineButton href="/proses" className="shrink-0 self-start md:self-auto">
          Pelajari Alur Lengkap
        </OutlineButton>
      </div>

      <ol className="mt-10 grid border border-garis bg-kapur sm:grid-cols-2 lg:grid-cols-4">
        {WORKFLOW_STEPS.map((step, i) => (
          <li
            key={step.num}
            className={[
              "flex flex-col justify-between border-garis p-6 sm:p-7",
              i > 0 ? "border-t sm:border-t-0" : "",
              i % 2 === 1 ? "sm:border-l" : "",
              i >= 2 ? "sm:border-t lg:border-t-0" : "",
              i > 0 ? "lg:border-l" : "",
            ].join(" ")}
          >
            <div>
              <span className="tabular font-mono text-3xl font-bold leading-none text-emas-ink">
                {step.num}
              </span>
              <h3 className="type-card-title mt-5 uppercase text-arang">{step.title}</h3>
              <p className="mt-3 text-[0.9375rem] leading-relaxed text-beton">{step.body}</p>
            </div>
            <div className="mt-6 border-t border-garis pt-4">
              <p className="label-mono text-abu">{step.deliverable}</p>
              <TextLink href={step.cta.href} className="mt-3">
                {step.cta.label}
              </TextLink>
            </div>
          </li>
        ))}
      </ol>

      {/* Panel sorotan fitur /pantau yang sudah ada */}
      <ArchitecturalCard
        tone="dark"
        accentEdge="left"
        accentColor="emas"
        padding="md"
        className="mt-6 flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between"
      >
        <div className="max-w-2xl">
          <span className="label-mono text-emas">Transparansi Lapangan</span>
          <p className="mt-2 text-lg font-bold text-kapur">
            Sudah menjadi klien Nandara Build? Pantau progres proyek Anda secara langsung.
          </p>
          <p className="mt-1 text-sm text-kapur/75">
            Lihat persentase pekerjaan, status termin, dokumentasi foto lapangan, dan dokumen SPK
            kapan saja lewat portal klien.
          </p>
        </div>
        <OutlineButton href="/pantau" tone="dark" className="shrink-0 self-start sm:self-auto">
          Buka Portal Pantau
        </OutlineButton>
      </ArchitecturalCard>
    </Section>
  );
}

/* ── 5. Keunggulan / Kenapa Kami berfoto lapangan + perbandingan + kalkulator ── */
const COMPARE_ROWS = [
  "Gambar rancangan sebelum pekerjaan dimulai",
  "RAB rinci per item pekerjaan sebelum DP",
  "Merek & spesifikasi material tertulis",
  "Harga dikunci di SPK resmi",
  "Pembayaran bertahap sesuai progres",
  "Garansi tertulis setelah serah terima",
];

function WhyUs({ pricing }: { pricing: PricingSettings }) {
  return (
    <Section id="keunggulan" className="bg-kapur">
      <DraftingRule label="Kenapa Nandara Build" meta="Standar Lapangan" />

      <div className="mt-8 grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-stretch">
        {/* Foto lapangan dominan + kartu catatan SPK */}
        <div className="flex flex-col gap-5">
          <div className="relative flex-1 overflow-hidden rounded-sharp border border-garis bg-arang">
            <Photo
              image={IMAGES.processSite}
              alt="Proses pengerjaan konstruksi di lapangan oleh tim Nandara Build"
              sizes="(min-width: 1024px) 640px, 95vw"
              className="h-full min-h-[300px] w-full object-cover"
            />
            <div className="border-t border-kapur/15 bg-arang p-5 text-kapur sm:p-6">
              <span className="label-mono text-emas">Komitmen Kontrak</span>
              <p className="mt-2 text-base font-semibold leading-snug text-kapur">
                Banyak pembengkakan biaya bermula dari kesepakatan lisan. Di Nandara Build, seluruh
                volume, merek material, dan jadwal dikunci tertulis sebelum pekerjaan dimulai.
              </p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <ArchitecturalCard tone="sand" padding="none" className="overflow-hidden">
              <Photo
                image={IMAGES.detailMaterial}
                alt="Detail material bangunan dan kerapian finishing Nandara Build"
                sizes="(min-width: 640px) 300px, 95vw"
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="p-4">
                <p className="text-sm font-bold uppercase tracking-[0.04em] text-arang">
                  Material Sesuai SPK
                </p>
                <p className="mt-1 text-xs leading-relaxed text-beton">
                  Merek dan mutu material tercantum jelas di dokumen RAB.
                </p>
              </div>
            </ArchitecturalCard>

            <ArchitecturalCard tone="sand" padding="none" className="overflow-hidden">
              <Photo
                image={IMAGES.interiorSpace}
                alt="Ruang interior rumah tinggal hasil pengerjaan Nandara Build"
                sizes="(min-width: 640px) 300px, 95vw"
                className="aspect-[16/10] w-full object-cover"
              />
              <div className="p-4">
                <p className="text-sm font-bold uppercase tracking-[0.04em] text-arang">
                  Rapi Hingga Serah Kunci
                </p>
                <p className="mt-1 text-xs leading-relaxed text-beton">
                  Pekerjaan dipantau berkala sampai pengecekan akhir dan garansi.
                </p>
              </div>
            </ArchitecturalCard>
          </div>
        </div>

        {/* Panel gelap daftar keunggulan faktual */}
        <ArchitecturalCard
          tone="dark"
          accentEdge="top"
          accentColor="emas"
          padding="lg"
          className="flex flex-col justify-between"
        >
          <div>
            <DisplayHeading as="h2" size="section" tone="dark">
              Kontraktor Tegas, Rapi, &amp; Bisa Diperiksa
            </DisplayHeading>
            <p className="mt-4 text-[0.9375rem] leading-relaxed text-kapur/80">
              Kepercayaan dibangun dari dokumen kerja yang terbuka, bukan sekadar janji harga murah
              di awal.
            </p>

            <ul className="mt-8 divide-y divide-kapur/15 border-y border-kapur/15">
              {REASONS.map((r) => (
                <li key={r.title} className="py-4">
                  <p className="text-base font-bold text-kapur">{r.title}</p>
                  <p className="mt-1 text-sm leading-relaxed text-kapur/75">{r.body}</p>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <GoldButton href={waLink("konsultasi & survei gratis")}>Konsultasi Gratis</GoldButton>
            <OutlineButton href="/proses" tone="dark">
              Pelajari Isi SPK
            </OutlineButton>
          </div>
        </ArchitecturalCard>
      </div>

      {/* Tabel perbandingan transparansi */}
      <ArchitecturalCard tone="light" padding="lg" className="mt-10 bg-white">
        <div id="transparansi" className="scroll-mt-24">
          <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
            <div>
              <span className="label-mono text-emas-ink">Perbandingan Standar Kerja</span>
              <h3 className="type-heading mt-2 uppercase text-arang">
                Nandara Build vs Borongan Tanpa Dokumen
              </h3>
            </div>
            <TextLink href="/proses#transparansi">Lihat contoh rincian RAB</TextLink>
          </div>

          <div className="mt-6 overflow-x-auto">
            <table className="w-full text-left">
              <caption className="sr-only">
                Perbandingan Nandara Build dengan borongan tanpa dokumen
              </caption>
              <thead>
                <tr className="border-b border-arang text-center text-xs font-bold uppercase tracking-[0.08em] text-arang">
                  <th scope="col" className="w-full pb-3 text-left">
                    Standar Pekerjaan
                  </th>
                  <th scope="col" className="whitespace-nowrap px-4 pb-3 text-emas-ink sm:px-6">
                    Nandara Build
                  </th>
                  <th scope="col" className="whitespace-nowrap px-4 pb-3 text-abu sm:px-6">
                    Borongan Biasa
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARE_ROWS.map((row) => (
                  <tr key={row} className="border-t border-garis">
                    <th scope="row" className="py-3.5 pr-4 text-[0.9375rem] font-medium text-beton">
                      {row}
                    </th>
                    <td className="text-center">
                      <Check className="mx-auto h-5 w-5 text-emas-ink" aria-label="Ya" />
                    </td>
                    <td className="text-center">
                      <X className="mx-auto h-5 w-5 text-abu" aria-label="Tidak" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </ArchitecturalCard>

      {/* Kalkulator estimasi biaya awal */}
      <div id="estimasi" className="mt-14 scroll-mt-24">
        <DraftingRule label="Estimasi Awal" meta="Kisaran Pasar" />
        <div className="mt-6 max-w-2xl">
          <DisplayHeading as="h2" size="section">
            Hitung Perkiraan Biayanya
          </DisplayHeading>
          <p className="type-body-lead mt-3 text-beton">
            Kisaran umum pasar untuk gambaran awal. Angka pasti untuk rumah Anda keluar dari RAB
            setelah survei gratis.
          </p>
        </div>
        <div className="mt-8">
          <Estimator pricing={pricing} />
        </div>
      </div>
    </Section>
  );
}

/* ── 6. Portofolio pilihan full-bleed (hanya foto proyek publik di situs/database) ── */
function FeaturedProjects({ projects }: { projects: Project[] }) {
  const fallbackShots = [
    {
      image: IMAGES.heroVilla,
      title: "Pembangunan Rumah Tinggal",
      meta: "Konstruksi Baru · Jawa Timur",
    },
    {
      image: IMAGES.interiorSpace,
      title: "Penataan Interior & Pencahayaan",
      meta: "Interior & Renovasi · Jawa Timur",
    },
    {
      image: IMAGES.processSite,
      title: "Pelaksanaan Struktur Lapangan",
      meta: "Konstruksi · Jawa Timur",
    },
  ];

  return (
    <section id="portofolio" className="scroll-mt-20 border-t border-garis bg-arang text-kapur">
      <div className="px-5 pb-10 pt-16 sm:px-8 md:pt-24">
        <DraftingRule tone="dark" label="Portofolio Pilihan" meta="Dokumentasi Asli" />
        <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div className="max-w-2xl">
            <DisplayHeading as="h2" size="section" tone="dark">
              Hasil Pekerjaan Di Lapangan
            </DisplayHeading>
            <p className="type-body-lead mt-4 text-kapur/80">
              Dokumentasi asli proyek pembangunan dan renovasi rumah tinggal yang dikerjakan tim
              Nandara Build.
            </p>
          </div>
          <OutlineButton
            href="/portofolio"
            tone="dark"
            className="shrink-0 self-start md:self-auto"
          >
            Lihat Semua Proyek
          </OutlineButton>
        </div>
      </div>

      {projects.length > 0 ? (
        <div className="grid border-t border-kapur/15 sm:grid-cols-2 lg:grid-cols-3">
          {projects.slice(0, 6).map((project, i) => {
            const cover = coverImage(project);
            const meta = [project.jenis, project.kota].filter(Boolean).join(" · ");
            return (
              <Link
                key={project.id}
                to="/portofolio/$slug"
                params={{ slug: project.slug }}
                className={[
                  "group relative block overflow-hidden border-kapur/15 bg-beton focus-visible:outline-offset-[-2px]",
                  i > 0 ? "border-t sm:border-t-0" : "",
                  i % 2 === 1 ? "sm:border-l" : "",
                  i >= 2 ? "sm:border-t" : "",
                  i % 3 !== 0 ? "lg:border-l" : "lg:border-l-0",
                  i >= 3 ? "lg:border-t" : "lg:border-t-0",
                ].join(" ")}
              >
                <div className="aspect-[4/3] w-full overflow-hidden">
                  {cover ? (
                    <img
                      src={mediaUrl(cover.id, 800)}
                      srcSet={`${mediaUrl(cover.id, 800)} 800w, ${mediaUrl(cover.id, 1200)} 1200w`}
                      sizes="(min-width: 1024px) 34vw, (min-width: 640px) 50vw, 100vw"
                      alt={cover.alt || project.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  ) : (
                    <div className="h-full w-full bg-beton" />
                  )}
                </div>
                <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_35%,rgb(28_26_23/0.9)_100%)]" />
                <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-5 sm:p-6">
                  <div className="min-w-0">
                    {meta ? <p className="label-mono text-emas">{meta}</p> : null}
                    <h3 className="mt-1.5 text-lg font-bold leading-snug text-kapur group-hover:text-emas-muda sm:text-xl">
                      {project.title}
                    </h3>
                  </div>
                  <span
                    aria-hidden
                    className="grid h-10 w-10 shrink-0 place-items-center rounded-sharp border border-kapur/35 bg-arang/80 text-kapur transition-colors group-hover:border-emas group-hover:bg-emas group-hover:text-arang"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      ) : (
        <div className="grid border-t border-kapur/15 md:grid-cols-3">
          {fallbackShots.map((shot, i) => (
            <Link
              key={shot.title}
              to="/portofolio"
              className={[
                "group relative block overflow-hidden border-kapur/15 bg-beton",
                i > 0 ? "border-t md:border-l md:border-t-0" : "",
              ].join(" ")}
            >
              <Photo
                image={shot.image}
                alt={shot.title}
                sizes="(min-width: 768px) 34vw, 100vw"
                className="aspect-[4/3] w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
              />
              <div className="absolute inset-0 bg-[linear-gradient(180deg,transparent_35%,rgb(28_26_23/0.9)_100%)]" />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6">
                <p className="label-mono text-emas">{shot.meta}</p>
                <h3 className="mt-1.5 text-lg font-bold text-kapur group-hover:text-emas-muda">
                  {shot.title}
                </h3>
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}

/* ── 7. Testimoni (hanya tampil bila ada data asli dari admin) ── */
function Testimonials({ items }: { items: Testimonial[] }) {
  if (items.length === 0) return null;
  return (
    <Section id="testimoni" className="bg-kapur">
      <DraftingRule label="Testimoni Klien" meta="Pengalaman Nyata" />
      <DisplayHeading as="h2" size="section" className="mt-8">
        Kata Pemilik Rumah Yang Sudah Bekerja Sama
      </DisplayHeading>

      <div className="mt-10 grid gap-6 md:grid-cols-3">
        {items.slice(0, 6).map((t) => (
          <ArchitecturalCard
            key={t.id}
            as="article"
            tone="light"
            accentEdge="top"
            accentColor="emas"
            padding="md"
            className="flex flex-col justify-between bg-white"
          >
            <blockquote className="text-[0.9375rem] leading-relaxed text-beton">
              “{t.kutipan}”
            </blockquote>
            <div className="mt-6 border-t border-garis pt-4">
              <p className="text-sm font-bold text-arang">
                {[t.nama, t.kota].filter(Boolean).join(", ")}
              </p>
              {t.proyek ? <p className="label-mono mt-1 text-emas-ink">{t.proyek}</p> : null}
            </div>
          </ArchitecturalCard>
        ))}
      </div>
    </Section>
  );
}

/* ── Panduan terbaru (tampil bila ada artikel terbit) ── */
function LatestArticles({ articles }: { articles: Article[] }) {
  if (articles.length === 0) return null;
  return (
    <Section id="artikel" className="bg-pasir">
      <DraftingRule label="Panduan Bangun" meta="Artikel Terbaru" />
      <div className="mt-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <DisplayHeading as="h2" size="section">
          Panduan Sebelum Membangun
        </DisplayHeading>
        <OutlineButton href="/artikel" className="shrink-0 self-start md:self-auto">
          Semua Artikel
        </OutlineButton>
      </div>
      <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {articles.slice(0, 3).map((a) => (
          <ArticleCard key={a.id} article={a} />
        ))}
      </div>
    </Section>
  );
}

/* ── FAQ (mempertahankan konsistensi JSON-LD FAQPage) ── */
function Faq() {
  return (
    <Section id="faq" className="bg-kapur">
      <DraftingRule label="Tanya Jawab" meta="FAQ" />
      <div className="mt-8 grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start lg:gap-16">
        <div>
          <DisplayHeading as="h2" size="section">
            Pertanyaan Yang Sering Diajukan
          </DisplayHeading>
          <p className="mt-4 text-[0.9375rem] leading-relaxed text-beton">
            Masih ada hal yang ingin ditanyakan soal survei, RAB, atau sistem kontrak? Hubungi tim
            kami langsung lewat WhatsApp.
          </p>
        </div>
        <FaqList />
      </div>
    </Section>
  );
}

/* ── 8. CTA Penutup Konsultasi Gratis (keras, foto penuh, dual CTA) ── */
function ClosingCta() {
  return (
    <section
      id="mulai"
      className="relative isolate overflow-hidden border-t border-garis bg-arang text-kapur"
    >
      <Photo
        image={IMAGES.interiorSpace}
        alt="Interior rumah hasil pengerjaan Nandara Build"
        sizes="100vw"
        className="absolute inset-0 -z-10 h-full w-full object-cover"
      />
      <div className="absolute inset-0 -z-10 bg-arang/80" />

      <div className="px-5 py-20 sm:px-8 md:py-28">
        <DraftingRule tone="dark" label="Mulai Proyek Anda" meta="Survei Gratis" />

        <div className="mx-auto mt-10 max-w-3xl text-center">
          <DisplayHeading as="h2" size="section" tone="dark">
            Siap Bangun Atau Renovasi <span className="text-emas">Dengan Tenang?</span>
          </DisplayHeading>
          <p className="type-body-lead mx-auto mt-5 max-w-xl text-kapur/85">
            Ceritakan rencana rumah Anda. Tim kami siap menjadwalkan survei ke lokasi, gratis dan
            tanpa kewajiban lanjut.
          </p>

          <ul className="mt-7 flex flex-col items-center justify-center gap-3 text-sm font-medium text-kapur/90 sm:flex-row sm:gap-8">
            {["Survei gratis", "RAB rinci sebelum DP", "Garansi tertulis di SPK"].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check className="h-4 w-4 text-emas" aria-hidden />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-9 flex flex-col justify-center gap-3 sm:flex-row">
            <GoldButton href={waLink("konsultasi & survei gratis")}>
              Konsultasi Gratis via WhatsApp
            </GoldButton>
            <GhostButton href="/kontak">Isi Form Survei</GhostButton>
          </div>
        </div>
      </div>
    </section>
  );
}

function Index() {
  const { projects, testimonials, pricing, articles } = Route.useLoaderData();
  return (
    <>
      <Hero />
      <KeyStats projectCount={projects.length} />
      <ServicesSection />
      <HowItWorks />
      <WhyUs pricing={pricing} />
      <FeaturedProjects projects={projects} />
      <Testimonials items={testimonials} />
      <LatestArticles articles={articles} />
      <Faq />
      <ClosingCta />
    </>
  );
}
