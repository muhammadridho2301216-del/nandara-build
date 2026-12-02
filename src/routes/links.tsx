import { createFileRoute, Link } from "@tanstack/react-router";
import { useReducedMotion } from "motion/react";
import {
  ArrowRight,
  ArrowUpRight,
  Calculator,
  ClipboardCheck,
  Globe,
  HardHat,
  Images,
  Instagram,
  Newspaper,
} from "lucide-react";

import { LogoMark } from "@/components/site/logo-mark";
import { Reveal } from "@/components/site/reveal";
import { TikTokIcon } from "@/components/site/social-icons";
import { WhatsAppIcon } from "@/components/site/whatsapp-float";
import { HERO_VIDEO, IMAGES } from "@/content/images";
import { CONTACT, SITE, waLink } from "@/content/site";
import { getPublishedProjects } from "@/lib/content.functions";
import { coverImage, mediaUrl } from "@/lib/content-types";

/**
 * Halaman link-in-bio (design.md §16.2) untuk link.nandara.tech:
 * kolom tunggal sempit di antara header & footer global, konsep visual Nandara
 * (kapur, panel arang, aksen emas) mengikuti struktur referensi rfxvisual.space/links.
 */
export const Route = createFileRoute("/links")({
  loader: async () => {
    const projects = await getPublishedProjects();
    // Proyek terbit terbaru (berdasarkan waktu dibuat) jadi kartu unggulan.
    const featured =
      [...projects].sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0] ?? null;
    return { featured };
  },
  head: () => ({
    meta: [
      { title: "Semua Link — Nandara Build" },
      {
        name: "description",
        content:
          "Semua tautan resmi Nandara Build: konsultasi gratis via WhatsApp, portofolio proyek, estimasi biaya, layanan, dan pantau proyek.",
      },
    ],
  }),
  component: LinksPage,
});

const LINK_BUTTONS = [
  { to: "/portofolio", label: "Lihat Portofolio", icon: Images },
  { to: "/estimasi-biaya", label: "Estimasi Biaya", icon: Calculator },
  { to: "/layanan", label: "Layanan Kami", icon: HardHat },
  { to: "/pantau", label: "Pantau Proyek Saya", icon: ClipboardCheck },
  { to: "/artikel", label: "Artikel & Panduan", icon: Newspaper },
  { to: "/", label: "Website Utama", icon: Globe },
] as const;

const SOCIALS = [
  { label: "WhatsApp Nandara Build", href: waLink(), Icon: WhatsAppIcon },
  { label: `Instagram ${CONTACT.instagram.handle}`, href: CONTACT.instagram.url, Icon: Instagram },
  { label: `TikTok ${CONTACT.tiktok.handle}`, href: CONTACT.tiktok.url, Icon: TikTokIcon },
] as const;

/**
 * Cover /links (design.md §16.4): banner video hero yang sama dengan homepage,
 * tetapi hanya sumber 16:9 untuk semua viewport — area cover memang tampil
 * landscape juga di HP. Reduced-motion: foto saja, pola §16.3.
 */
function CoverMedia() {
  const reduce = useReducedMotion();
  if (reduce) {
    return (
      <img
        src={IMAGES.heroVilla.src}
        srcSet={IMAGES.heroVilla.srcSet}
        sizes="480px"
        alt="Hasil proyek Nandara Build"
        className="aspect-[16/10] w-full object-cover"
      />
    );
  }
  return (
    <video
      aria-hidden
      src={HERO_VIDEO.desktop}
      poster={IMAGES.heroVilla.src}
      autoPlay
      muted
      loop
      playsInline
      preload="metadata"
      className="aspect-[16/10] w-full object-cover"
    />
  );
}

function LinksPage() {
  const { featured } = Route.useLoaderData();
  const featuredCover = featured ? coverImage(featured) : undefined;
  const deskripsiSingkat = `${SITE.description.split(". ")[0]}.`;

  return (
    <section className="px-5 pb-6 pt-8 sm:px-8 md:pt-12">
      <div className="mx-auto w-full max-w-[480px]">
        <Reveal>
          {/* Cover + logo menimpa tepi bawah */}
          <div className="relative overflow-hidden rounded-[24px] bg-pasir">
            <CoverMedia />
            <span className="absolute bottom-3 right-3 rounded-full bg-arang/85 px-3 py-1 text-xs font-medium text-kapur">
              Jawa Timur
            </span>
          </div>
          <div className="relative z-10 -mt-9 flex justify-center">
            <span className="grid h-[4.5rem] w-[4.5rem] place-items-center rounded-full bg-white shadow-[var(--shadow-card)] ring-1 ring-garis">
              <LogoMark size={42} />
            </span>
          </div>
        </Reveal>

        <Reveal delay={0.05}>
          <div className="mt-4 text-center">
            <h1 className="text-[1.75rem] font-semibold leading-tight tracking-[-0.02em] text-arang">
              {SITE.name}
            </h1>
            <p className="mt-0.5 font-medium text-emas-ink">{CONTACT.instagram.handle}</p>
            <p className="mt-3 font-medium text-arang">{SITE.tagline}</p>
            <p className="mx-auto mt-1.5 max-w-[22rem] text-sm leading-relaxed text-abu">
              {deskripsiSingkat}
            </p>
          </div>

          <div className="mt-5 flex justify-center gap-3">
            {SOCIALS.map(({ label, href, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                aria-label={label}
                className="grid h-11 w-11 place-items-center rounded-xl bg-arang text-kapur transition-colors hover:bg-emas hover:text-arang"
              >
                <Icon className="h-5 w-5" />
              </a>
            ))}
          </div>
        </Reveal>

        <Reveal delay={0.1}>
          <div className="mt-8 space-y-3">
            <a
              href={waLink()}
              target="_blank"
              rel="noreferrer"
              className="flex min-h-[52px] items-center gap-3 rounded-full bg-emas px-5 font-semibold text-arang transition hover:bg-emas-muda active:scale-[0.97]"
            >
              <WhatsAppIcon className="h-5 w-5 shrink-0" />
              <span className="flex-1">Konsultasi Gratis</span>
              <ArrowUpRight className="h-5 w-5 shrink-0" aria-hidden />
            </a>
            {LINK_BUTTONS.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className="flex min-h-[52px] items-center gap-3 rounded-full border border-batu bg-white px-5 font-medium text-arang transition hover:border-arang active:scale-[0.97]"
              >
                <Icon className="h-5 w-5 shrink-0 text-emas-ink" aria-hidden />
                <span className="flex-1">{label}</span>
                <ArrowRight className="h-5 w-5 shrink-0 text-abu" aria-hidden />
              </Link>
            ))}
          </div>
        </Reveal>

        {featured && (
          <Reveal delay={0.15}>
            <div className="mt-10">
              <p className="label-mono text-emas-ink">Portofolio · Proyek Terbaru</p>
              <Link
                to="/portofolio/$slug"
                params={{ slug: featured.slug }}
                className="group mt-3 block overflow-hidden rounded-[24px] bg-arang text-kapur focus-visible:outline-offset-4"
              >
                {featuredCover ? (
                  featuredCover.kind === "video" ? (
                    <video
                      src={mediaUrl(featuredCover.id)}
                      muted
                      loop
                      autoPlay
                      playsInline
                      preload="metadata"
                      aria-label={featuredCover.alt || featured.title}
                      className="aspect-[16/10] w-full object-cover"
                    />
                  ) : (
                    <img
                      src={mediaUrl(featuredCover.id, 800)}
                      alt={featuredCover.alt || featured.title}
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  )
                ) : null}
                <div className="p-5">
                  <h2 className="text-lg font-semibold leading-snug">{featured.title}</h2>
                  <p className="mt-1 text-sm text-kapur/60">
                    {[featured.jenis, featured.kota].filter(Boolean).join(" · ")}
                  </p>
                  <span className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-emas">
                    Lihat Detail
                    <ArrowRight
                      className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
                      aria-hidden
                    />
                  </span>
                </div>
              </Link>
            </div>
          </Reveal>
        )}
      </div>
    </section>
  );
}
