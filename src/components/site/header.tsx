import { Link } from "@tanstack/react-router";
import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";

import { CONTACT, NAV, SITE, waLink } from "@/content/site";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";

import { LogoMark } from "./logo-mark";
import { WhatsAppIcon } from "./whatsapp-float";

export function Wordmark({
  size = "md",
  tone = "light",
  stacked = false,
}: {
  size?: "md" | "lg";
  tone?: "light" | "dark";
  stacked?: boolean;
}) {
  const px = size === "lg" ? 44 : 36;
  return (
    <span className={cn("flex min-w-0 items-center gap-2.5", stacked && "flex-col gap-1")}>
      <LogoMark size={px} className="shrink-0" />
      <span className={cn("min-w-0 leading-none", stacked && "text-center")}>
        <span
          className={cn(
            "-mr-[0.2em] block text-sm font-semibold uppercase tracking-[0.2em]",
            tone === "dark" ? "text-kapur" : "text-arang",
          )}
        >
          Nandara
        </span>
        <span
          className={cn(
            "-mr-[0.42em] mt-1 block text-xs font-medium uppercase tracking-[0.36em]",
            tone === "dark" ? "text-emas" : "text-emas-ink",
          )}
        >
          Build
        </span>
      </span>
    </span>
  );
}

const navLink =
  "title-4 whitespace-nowrap rounded-full px-3 py-2 text-beton transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:text-arang";
const navActive = { className: "!bg-white !text-arang" };

/** Header floating ringkas (landing-page-design B7): pill melayang; menu HP = panel solid di bawah pill (§16.1). */
export function Header() {
  const [open, setOpen] = useState(false);
  const main = NAV.filter((n) => !("footerOnly" in n));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5">
      <div className="relative z-20 mx-auto flex h-16 w-full max-w-[1280px] items-center justify-between gap-4 rounded-full border border-batu/60 bg-kapur px-4 shadow-[0_8px_24px_-12px_rgb(28_26_23/0.25)] sm:px-5">
        <Link to="/" aria-label={`${SITE.name}, beranda`} onClick={() => setOpen(false)}>
          <Wordmark />
        </Link>

        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 rounded-full bg-pasir p-1 lg:flex"
        >
          {main.map((item) => (
            <Link key={item.to} to={item.to} className={navLink} activeProps={navActive}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Button
            asChild
            variant="pillGold"
            size="sm"
            className="hidden min-h-11 px-5 lg:inline-flex"
          >
            <a href={waLink()} target="_blank" rel="noreferrer">
              Konsultasi gratis
            </a>
          </Button>

          <Button
            type="button"
            variant="secondary"
            size="icon"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
            aria-controls="menu-mobile"
            onClick={() => setOpen((v) => !v)}
            className="rounded-full border-batu bg-white normal-case tracking-normal lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {open && (
        <nav
          id="menu-mobile"
          aria-label="Navigasi utama"
          className="animate-in fade-in slide-in-from-top-1 fixed inset-x-3 top-[84px] z-10 flex max-h-[calc(100dvh-96px)] flex-col overflow-y-auto rounded-[24px] border border-batu bg-kapur px-6 pb-8 pt-4 shadow-[0_24px_48px_-12px_rgb(28_26_23/0.35),0_4px_12px_rgb(28_26_23/0.12)] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] sm:inset-x-5 lg:hidden"
        >
          <ul className="divide-y divide-batu/60">
            {NAV.map((item) => (
              <li key={item.to}>
                <Link
                  to={item.to}
                  onClick={() => setOpen(false)}
                  className="heading-4 block py-4 text-arang transition-colors hover:text-emas-ink"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <Button asChild variant="pillGold" className="w-full">
              <a href={waLink()} target="_blank" rel="noreferrer">
                <WhatsAppIcon className="h-5 w-5" />
                Konsultasi gratis via WhatsApp
              </a>
            </Button>
            <p className="caption-2 mt-4 text-center font-mono text-abu">
              {CONTACT.whatsappDisplay}
            </p>
          </div>
        </nav>
      )}
    </header>
  );
}
