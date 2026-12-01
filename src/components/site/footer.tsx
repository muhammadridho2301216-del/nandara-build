import { Link } from "@tanstack/react-router";
import { ArrowUpRight, Instagram } from "lucide-react";

import { Button } from "@/components/ui/button";
import { CONTACT, NAV, SITE, waLink } from "@/content/site";

import { TikTokIcon } from "./social-icons";
import { WhatsAppIcon } from "./whatsapp-float";

/** Footer editorial gelap ala Steevlp: ajakan kolaborasi di atas + wordmark besar di tepi bawah. */
export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="mt-10 px-3 pb-4 sm:px-5">
      <div className="mx-auto w-full max-w-[1320px] overflow-hidden rounded-[24px] bg-arang px-6 pb-8 pt-12 text-kapur sm:px-10 md:px-14 md:pt-16">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <h2 className="heading-4 text-kapur">
              Siap mulai bangun
              <br />
              <span className="text-emas">rumah impian Anda?</span>
            </h2>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-kapur/70">
              RAB rinci dan SPK resmi sebelum DP, survei gratis. Melayani {SITE.area}.
            </p>
            <Button
              asChild
              variant="pillWhite"
              className="mt-6 min-h-11 gap-3 py-1.5 pl-5 pr-1.5 text-sm"
            >
              <a href={waLink("konsultasi dan survei gratis")} target="_blank" rel="noreferrer">
                <span>Konsultasi Gratis</span>
                <span
                  aria-hidden
                  className="grid h-8 w-8 place-items-center rounded-full bg-emas text-arang"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </a>
            </Button>
          </div>

          <div>
            <p className="text-xs font-medium text-kapur/50">Navigasi</p>
            <ul className="mt-4 space-y-2.5">
              {NAV.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    className="text-sm text-kapur/80 transition-colors hover:text-emas"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-medium text-kapur/50">Hubungi kami</p>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href={waLink()}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-kapur/80 transition-colors hover:text-emas"
                >
                  <WhatsAppIcon className="h-4 w-4" />
                  <span className="tabular font-mono">{CONTACT.whatsappDisplay}</span>
                </a>
              </li>
              <li>
                <Link to="/pantau" className="text-kapur/80 transition-colors hover:text-emas">
                  Pantau proyek (klien)
                </Link>
              </li>
              <li>
                <a
                  href={CONTACT.instagram.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-kapur/80 transition-colors hover:text-emas"
                >
                  <Instagram className="h-4 w-4" />
                  {CONTACT.instagram.handle}
                </a>
              </li>
              <li>
                <a
                  href={CONTACT.tiktok.url}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-kapur/80 transition-colors hover:text-emas"
                >
                  <TikTokIcon className="h-4 w-4" />
                  {CONTACT.tiktok.handle}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Wordmark raksasa editorial di bagian bawah (DNA Steevlp) */}
        <div
          aria-hidden
          className="mt-14 select-none overflow-hidden whitespace-nowrap border-t border-kapur/12 pt-8 text-center text-[clamp(2.5rem,11vw,8.5rem)] font-semibold leading-none tracking-[-0.04em] text-kapur/90"
        >
          Nandara <span className="text-emas">Build</span>
        </div>

        <div className="mt-6 flex flex-col gap-2 text-xs text-kapur/60 sm:flex-row sm:justify-between">
          <p>
            © {year} {SITE.name}
          </p>
          <div className="flex flex-col gap-2 sm:flex-row sm:gap-6">
            <Link
              to="/kebijakan-privasi"
              className="underline-offset-4 transition-colors hover:text-emas hover:underline"
            >
              Kebijakan privasi
            </Link>
            <p>{SITE.tagline}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
