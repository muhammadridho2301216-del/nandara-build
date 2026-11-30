import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Primitif desain Nandara Build — v2.1 "Block × HDR · Kontraktor Gagah" (design.md §13 & §14).
 * Kerangka: garis bingkai tipis, sudut tegas, skala tipografi display tebal rapat, angka mono raksasa.
 * Tanpa gradasi pastel, blob/organik, emoji sebagai ikon, teks outline, starburst, atau glassmorphism.
 */

/** Section dengan garis pemisah atas yang menyambung ke garis bingkai halaman. */
export function Section({
  id,
  className,
  inner,
  children,
}: {
  id?: string;
  className?: string;
  inner?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={cn("scroll-mt-20 border-t border-garis", className)}>
      <div className={cn("px-5 py-16 sm:px-8 md:py-24", inner)}>{children}</div>
    </section>
  );
}

/** Label kecil berhuruf mono (gaya subjudul Block; hindari pola "01 — LABEL"). */
export function Eyebrow({
  children,
  tone = "light",
  className,
}: {
  children: ReactNode;
  index?: string | undefined;
  tone?: "light" | "dark";
  className?: string;
}) {
  return (
    <span className={cn("label-mono", tone === "dark" ? "text-emas" : "text-emas-ink", className)}>
      {children}
    </span>
  );
}

/** Dulu aksen serif-italic. Kini sengaja polos — mewarisi gaya judul (design.md §13). */
export function Italic({ children }: { children: ReactNode; tone?: "light" | "dark" }) {
  return <>{children}</>;
}

/** Headline display uppercase tebal rapat untuk hero & section utama. */
export function DisplayHeading({
  as: Tag = "h2",
  size = "section",
  tone = "light",
  className,
  children,
}: {
  as?: "h1" | "h2" | "h3";
  size?: "hero" | "section" | "sub";
  tone?: "light" | "dark";
  className?: string;
  children: ReactNode;
}) {
  const scaleClass =
    size === "hero"
      ? "type-display-hero"
      : size === "sub"
        ? "type-heading uppercase"
        : "type-display-section";

  return (
    <Tag className={cn(scaleClass, tone === "dark" ? "text-kapur" : "text-arang", className)}>
      {children}
    </Tag>
  );
}

type ButtonProps = {
  href: string;
  children: ReactNode;
  className?: string;
  tone?: "light" | "dark";
};

function linkTarget(href: string) {
  return href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {};
}

const buttonBase =
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-sharp px-6 text-[0.8125rem] font-bold uppercase tracking-[0.08em] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2";

/** Tombol primer tegas: emas di atas arang/terang (kontras 7,3:1). */
export function GoldButton({ href, children, className }: ButtonProps) {
  return (
    <a
      href={href}
      {...linkTarget(href)}
      className={cn(
        buttonBase,
        "border border-emas bg-emas text-arang hover:border-emas-muda hover:bg-emas-muda focus-visible:outline-emas-ink",
        className,
      )}
    >
      {children}
    </a>
  );
}

/** Tombol sekunder outline tegas (adaptif untuk latar terang maupun arang). */
export function OutlineButton({ href, children, className, tone = "light" }: ButtonProps) {
  return (
    <a
      href={href}
      {...linkTarget(href)}
      className={cn(
        buttonBase,
        tone === "dark"
          ? "border-[1.5px] border-emas/80 bg-transparent text-kapur hover:border-emas hover:bg-emas/15 focus-visible:outline-emas"
          : "border-[1.5px] border-arang bg-transparent text-arang hover:bg-arang hover:text-kapur focus-visible:outline-emas-ink",
        className,
      )}
    >
      {children}
    </a>
  );
}

/** Tombol outline kapur tegas untuk latar gelap/foto penuh. */
export function GhostButton({ href, children, className }: ButtonProps) {
  return (
    <a
      href={href}
      {...linkTarget(href)}
      className={cn(
        buttonBase,
        "border-[1.5px] border-kapur/75 bg-transparent text-kapur hover:border-kapur hover:bg-kapur hover:text-arang focus-visible:outline-emas",
        className,
      )}
    >
      {children}
    </a>
  );
}

/** Tautan teks bergaris bawah warna aksen (kontras ≥ 5,0:1 di latar terang). */
export function TextLink({ href, children, className, tone = "light" }: ButtonProps) {
  return (
    <a
      href={href}
      {...linkTarget(href)}
      className={cn(
        "inline-flex w-fit text-[0.9375rem] font-semibold underline decoration-1 underline-offset-4 transition-colors duration-150",
        tone === "dark" ? "text-emas hover:text-emas-muda" : "text-emas-ink hover:text-arang",
        className,
      )}
    >
      {children}
    </a>
  );
}

/** Kartu bersudut tegas / minim radius tanpa bayangan lembut berlebihan atau glassmorphism. */
export function ArchitecturalCard({
  as: Tag = "div",
  tone = "light",
  accentEdge = "none",
  accentColor = "emas",
  padding = "md",
  interactive = false,
  className,
  children,
}: {
  as?: "div" | "article" | "section";
  tone?: "light" | "sand" | "dark";
  accentEdge?: "none" | "top" | "left";
  accentColor?: "emas" | "bata" | "arang";
  padding?: "none" | "sm" | "md" | "lg";
  interactive?: boolean;
  className?: string;
  children: ReactNode;
}) {
  const toneClass =
    tone === "dark"
      ? "border-kapur/20 bg-arang text-kapur"
      : tone === "sand"
        ? "border-garis bg-pasir text-arang"
        : "border-garis bg-kapur text-arang";

  const accentTopMap = {
    emas: "border-t-2 border-t-emas",
    bata: "border-t-2 border-t-bata",
    arang: "border-t-2 border-t-arang",
  };
  const accentLeftMap = {
    emas: "border-l-2 border-l-emas",
    bata: "border-l-2 border-l-bata",
    arang: "border-l-2 border-l-arang",
  };

  const accentClass =
    accentEdge === "top"
      ? accentTopMap[accentColor]
      : accentEdge === "left"
        ? accentLeftMap[accentColor]
        : "";

  const paddingClass =
    padding === "none"
      ? ""
      : padding === "sm"
        ? "p-4 sm:p-5"
        : padding === "lg"
          ? "p-6 sm:p-8 md:p-10"
          : "p-5 sm:p-6";

  const hoverClass = interactive
    ? tone === "dark"
      ? "transition-colors duration-150 hover:border-emas"
      : "transition-colors duration-150 hover:border-arang"
    : "";

  return (
    <Tag
      className={cn(
        "rounded-sharp border",
        toneClass,
        accentClass,
        paddingClass,
        hoverClass,
        className,
      )}
    >
      {children}
    </Tag>
  );
}

/**
 * Garis pemisah horizontal ala gambar kerja arsitek dengan tanda ujung (tick) vertikal.
 * Ringan, tegas, tanpa latar grid blueprint dan tanpa nomor "01 — LABEL".
 */
export function DraftingRule({
  label,
  meta,
  tone = "light",
  className,
}: {
  label?: string;
  meta?: string;
  tone?: "light" | "dark";
  className?: string;
}) {
  const lineColor = tone === "dark" ? "bg-kapur/25" : "bg-garis";
  const tickColor = tone === "dark" ? "bg-emas/70" : "bg-arang/45";
  const textColor = tone === "dark" ? "text-kapur/70" : "text-abu";

  return (
    <div
      role={label ? "separator" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("flex w-full items-center gap-3", className)}
    >
      <span className={cn("h-2.5 w-px shrink-0", tickColor)} />
      {label ? <span className={cn("label-mono min-w-0 truncate", textColor)}>{label}</span> : null}
      <span className={cn("h-px min-w-4 flex-1", lineColor)} />
      {meta ? (
        <span className={cn("label-mono tabular min-w-0 truncate", textColor)}>{meta}</span>
      ) : null}
      <span className={cn("h-2.5 w-px shrink-0", tickColor)} />
    </div>
  );
}

export type StatItem = {
  /** Angka/nilai utama — wajib data nyata atau fakta kebijakan resmi. */
  value: string;
  /** Satuan opsional di samping angka, mis. "m²", "hari", "%". */
  unit?: string;
  /** Label singkat di bawah angka. */
  label: string;
  /** Keterangan tambahan opsional (mis. sumber atau catatan pembaruan). */
  note?: string;
};

/**
 * Strip statistik angka raksasa (JetBrains Mono, tabular-nums) bersekat garis tegas.
 * Di latar terang memakai teks arang/emas-ink (tidak pernah emas murni) demi kontras WCAG AA.
 */
export function StatStrip({
  items,
  tone = "dark",
  columns,
  className,
}: {
  items: ReadonlyArray<StatItem>;
  tone?: "dark" | "light" | "sand";
  columns?: 2 | 3 | 4;
  className?: string;
}) {
  const colCount = columns ?? (items.length <= 2 ? 2 : items.length === 3 ? 3 : 4);
  const gridClass =
    colCount === 2
      ? "sm:grid-cols-2"
      : colCount === 3
        ? "sm:grid-cols-3"
        : "sm:grid-cols-2 lg:grid-cols-4";

  const surfaceClass =
    tone === "dark"
      ? "border-kapur/20 bg-arang text-kapur divide-kapur/15"
      : tone === "sand"
        ? "border-garis bg-pasir text-arang divide-garis"
        : "border-garis bg-kapur text-arang divide-garis";

  const valueClass = tone === "dark" ? "text-emas" : "text-arang";
  const unitClass = tone === "dark" ? "text-kapur/75" : "text-emas-ink";
  const labelClass = tone === "dark" ? "text-kapur" : "text-arang";
  const noteClass = tone === "dark" ? "text-kapur/65" : "text-abu";

  return (
    <dl
      className={cn(
        "grid grid-cols-1 divide-y border-y sm:divide-x sm:divide-y-0",
        gridClass,
        surfaceClass,
        className,
      )}
    >
      {items.map((item) => (
        <div
          key={`${item.value}-${item.label}`}
          className="flex flex-col justify-between px-5 py-7 sm:px-6 sm:py-8"
        >
          <dd className="flex items-baseline gap-1.5">
            <span className={cn("type-stat-giant", valueClass)}>{item.value}</span>
            {item.unit ? (
              <span className={cn("label-mono tabular", unitClass)}>{item.unit}</span>
            ) : null}
          </dd>
          <dt className={cn("mt-4 label-mono", labelClass)}>{item.label}</dt>
          {item.note ? <p className={cn("mt-1.5 type-caption", noteClass)}>{item.note}</p> : null}
        </div>
      ))}
    </dl>
  );
}

/** Judul section rata kiri/tengah dengan hierarki tegas (opsional mode display uppercase). */
export function SectionHeading({
  label,
  title,
  intro,
  tone = "light",
  align = "left",
  display = false,
}: {
  index?: string;
  label?: string;
  title: ReactNode;
  intro?: ReactNode;
  tone?: "light" | "dark";
  align?: "left" | "center";
  display?: boolean;
}) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center")}>
      {label ? <Eyebrow tone={tone}>{label}</Eyebrow> : null}
      <h2
        className={cn(
          display
            ? "type-display-section"
            : "text-[1.875rem] font-normal leading-[1.15] tracking-[-0.02em] sm:text-[2.375rem]",
          label && "mt-3",
          tone === "dark" ? "text-kapur" : "text-arang",
        )}
      >
        {title}
      </h2>
      {intro ? (
        <p className={cn("mt-4 type-body-lead", tone === "dark" ? "text-kapur/75" : "text-abu")}>
          {intro}
        </p>
      ) : null}
    </div>
  );
}

/** Judul tengah huruf kapital + garis kecil (HDR). */
export function CenteredTitle({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("text-center", className)}>
      <h2 className="text-[1.5rem] font-bold uppercase tracking-[0.04em] text-emas-ink sm:text-[2rem]">
        {children}
      </h2>
      <span aria-hidden className="mx-auto mt-4 block h-[2px] w-12 bg-emas-ink" />
    </div>
  );
}

/** (Lama) garis ukur — kini tidak dipakai; dipertahankan agar impor lama tetap aman. */
export function MeasureLine(_: { label: string; tone?: "light" | "dark"; className?: string }) {
  return null;
}

/** Penanda konten contoh — agar tidak dikira data asli. */
export function SampleBadge({ children = "Contoh ilustrasi" }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-sharp border border-bata/30 bg-pasir px-2 py-1 font-mono text-[0.6875rem] font-medium uppercase tracking-[0.08em] text-bata">
      {children}
    </span>
  );
}
