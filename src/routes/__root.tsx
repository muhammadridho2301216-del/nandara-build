import {
  Outlet,
  Link,
  createRootRoute,
  useRouter,
  useRouterState,
  HeadContent,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { Footer } from "@/components/site/footer";
import { Header } from "@/components/site/header";
import { WhatsAppFloat } from "@/components/site/whatsapp-float";
import { absUrl } from "@/lib/abs-url";
import { installWhatsAppTracking } from "@/lib/analytics";

import jakartaFont from "@fontsource-variable/plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2?url";

import appCss from "../styles.css?url";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Halaman tidak ditemukan</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Halaman yang Anda cari tidak ada atau sudah dipindahkan.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Kembali ke beranda
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: { error: Error; reset: () => void }) {
  console.error(error);
  const router = useRouter();

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold tracking-tight text-foreground">
          Halaman gagal dimuat
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Terjadi kesalahan di sisi kami. Silakan coba muat ulang atau kembali ke beranda.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Coba lagi
          </button>
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-md border border-input bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
          >
            Kembali ke beranda
          </a>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      {
        name: "viewport",
        content: "width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no",
      },
      { title: "Nandara Build — Solusi Konstruksi & Renovasi Tanpa Repot" },
      {
        name: "description",
        content:
          "Nandara Build: jasa arsitektur, perencanaan RAB, dan kontraktor renovasi. We Design. We Build. You Enjoy.",
      },
      { name: "author", content: "Nandara Build" },
      { name: "theme-color", content: "#1c1a17" },
      { property: "og:title", content: "Nandara Build — Solusi Konstruksi & Renovasi Tanpa Repot" },
      {
        property: "og:description",
        content:
          "Perencanaan matang, RAB transparan, dan garansi ketepatan waktu untuk rumah impian Anda.",
      },
      { property: "og:type", content: "website" },
      { property: "og:site_name", content: "Nandara Build" },
      { property: "og:locale", content: "id_ID" },
      { property: "og:image", content: absUrl("/og-image.png") },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "Nandara Build: Bangun & renovasi tanpa repot" },
      { name: "twitter:image", content: absUrl("/og-image.png") },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      {
        rel: "stylesheet",
        href: appCss,
      },
      {
        rel: "preload",
        href: jakartaFont,
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      { rel: "icon", type: "image/svg+xml", href: "/favicon.svg" },
      { rel: "icon", type: "image/png", href: "/favicon.png" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png" },
    ],
  }),
  scripts: () => analyticsScripts(),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

/** Script analytics aktif bila VITE_GA_ID atau VITE_PLAUSIBLE_DOMAIN diisi saat build. */
function analyticsScripts() {
  const gaId = import.meta.env["VITE_GA_ID"] as string | undefined;
  const plausible = import.meta.env["VITE_PLAUSIBLE_DOMAIN"] as string | undefined;
  const out: {
    src?: string;
    async?: boolean;
    defer?: boolean;
    children?: string;
    "data-domain"?: string;
  }[] = [];
  if (gaId && /^G-[A-Z0-9]+$/.test(gaId)) {
    out.push({ src: `https://www.googletagmanager.com/gtag/js?id=${gaId}`, async: true });
    out.push({
      children: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}window.gtag=gtag;gtag('js',new Date());gtag('config','${gaId}');`,
    });
  }
  if (plausible && /^[a-z0-9.-]+$/i.test(plausible)) {
    out.push({ src: "https://plausible.io/js/script.js", defer: true, "data-domain": plausible });
  }
  return out;
}

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="id">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  useEffect(() => installWhatsAppTracking(), []);
  const isAdmin = useRouterState({
    select: (s) => /^\/(admin|pantau)(\/|$)/.test(s.location.pathname),
  });

  // Halaman admin & portal klien memakai tampilan sendiri, tanpa header/footer situs.
  if (isAdmin) return <Outlet />;

  return (
    <>
      <a
        href="#konten"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-md focus:bg-arang focus:px-4 focus:py-3 focus:text-kapur"
      >
        Langsung ke konten
      </a>
      <Header />
      <main id="konten" className="mx-auto w-full max-w-[1360px] border-x border-garis">
        {/* Halaman anak dirender di sini. Jangan hapus <Outlet />. */}
        <Outlet />
      </main>
      <Footer />
      <WhatsAppFloat />
    </>
  );
}
