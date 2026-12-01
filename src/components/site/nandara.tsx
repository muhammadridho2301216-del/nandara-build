import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/**
 * Primitif desain Nandara Build — v3 "Minimalis Aesthetic" (design.md §15).
 * Kanvas terang lega, sudut lembut, tipografi Title Case tenang, tanpa over-icon & tanpa garis kaku.
 */

/** Section dengan ruang napas lega tanpa border-top berat. */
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
    <section id={id} className={cn("scroll-mt-20", className)}>
      <div className={cn("px-5 py-14 sm:px-8 md:py-20", inner)}>{children}</div>
    </section>
  );
}

/** Label mikro tenang (1–3 kata singkat, bukan kalimat). */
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
    <span
      className={cn(
        "inline-block text-xs font-medium tracking-[0.06em]",
        tone === "dark" ? "text-emas" : "text-emas-ink",
        className,
      )}
    >
      {children}
    </span>
  );
}

/** Dipertahankan agar impor halaman lama tetap aman. */
export function Italic({ children }: { children: ReactNode; tone?: "light" | "dark" }) {
  return <>{children}</>;
}

/** Headline Title Case tenang dengan hierarki jelas di HP & desktop. */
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
        ? "type-heading"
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
  "inline-flex min-h-12 items-center justify-center gap-2 rounded-full px-6 text-[0.9375rem] font-medium transition duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.98]";

/** Tombol primer kapsul emas (kontras 7,3:1 dengan teks arang). */
export function GoldButton({ href, children, className }: ButtonProps) {
  return (
    <a
      href={href}
      {...linkTarget(href)}
      className={cn(
        buttonBase,
        "bg-emas text-arang hover:bg-emas-muda focus-visible:outline-emas-ink",
        className,
      )}
    >
      {children}
    </a>
  );
}

/** Tombol sekunder kapsul tenang (adaptif untuk latar terang maupun gelap). */
export function OutlineButton({ href, children, className, tone = "light" }: ButtonProps) {
  return (
    <a
      href={href}
      {...linkTarget(href)}
      className={cn(
        buttonBase,
        tone === "dark"
          ? "border border-kapur/35 bg-transparent text-kapur hover:border-kapur hover:bg-kapur/10 focus-visible:outline-emas"
          : "border border-arang/25 bg-transparent text-arang hover:border-arang hover:bg-arang hover:text-kapur focus-visible:outline-emas-ink",
        className,
      )}
    >
      {children}
    </a>
  );
}

/** Tombol sekunder di atas foto penuh/gelap. */
export function GhostButton({ href, children, className }: ButtonProps) {
  return (
    <a
      href={href}
      {...linkTarget(href)}
      className={cn(
        buttonBase,
        "border border-kapur/45 bg-arang/40 text-kapur hover:border-kapur hover:bg-kapur hover:text-arang focus-visible:outline-emas",
        className,
      )}
    >
      {children}
    </a>
  );
}

/** Tautan teks bersih bergaris bawah halus. */
export function TextLink({ href, children, className, tone = "light" }: ButtonProps) {
  return (
    <a
      href={href}
      {...linkTarget(href)}
      className={cn(
        "inline-flex w-fit items-center gap-1.5 text-[0.9375rem] font-medium underline decoration-1 underline-offset-4 transition-colors duration-150",
        tone === "dark" ? "text-emas hover:text-emas-muda" : "text-emas-ink hover:text-arang",
        className,
      )}
    >
      {children}
    </a>
  );
}

/** Kartu lembut minimalis tanpa border kaku. */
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
      ? "bg-arang text-kapur"
      : tone === "sand"
        ? "bg-pasir/80 text-arang"
        : "border border-batu/60 bg-white text-arang";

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
    ? "transition-shadow duration-200 hover:shadow-[var(--shadow-card)]"
    : "";

  return (
    <Tag className={cn("rounded-2xl", toneClass, accentClass, paddingClass, hoverClass, className)}>
      {children}
    </Tag>
  );
}

/** Garis pemisah sangat halus (dipertahankan bila dibutuhkan secara hemat). */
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
  const lineColor = tone === "dark" ? "bg-kapur/15" : "bg-batu/70";
  const textColor = tone === "dark" ? "text-kapur/65" : "text-abu";

  return (
    <div
      role={label ? "separator" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={cn("flex w-full items-center gap-3", className)}
    >
      {label ? <span className={cn("text-xs font-medium", textColor)}>{label}</span> : null}
      <span className={cn("h-px flex-1", lineColor)} />
      {meta ? <span className={cn("text-xs", textColor)}>{meta}</span> : null}
    </div>
  );
}

export type StatItem = {
  /** Angka/nilai utama — wajib data nyata atau fakta kebijakan resmi. */
  value: string;
  /** Satuan opsional di samping angka. */
  unit?: string;
  /** Label singkat di bawah angka. */
  label: string;
  /** Keterangan tambahan opsional. */
  note?: string;
};

/**
 * Strip statistik bersih & lega di latar terang atau gelap (tanpa kotak berat).
 */
export function StatStrip({
  items,
  tone = "light",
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
      ? "grid-cols-2"
      : colCount === 3
        ? "grid-cols-1 sm:grid-cols-3"
        : "grid-cols-2 lg:grid-cols-4";

  const surfaceClass =
    tone === "dark"
      ? "bg-arang text-kapur"
      : tone === "sand"
        ? "bg-pasir/70 text-arang"
        : "bg-kapur text-arang";

  const dividerClass = tone === "dark" ? "lg:divide-kapur/15" : "lg:divide-batu/70";

  const valueClass = tone === "dark" ? "text-emas" : "text-arang";
  const unitClass = tone === "dark" ? "text-kapur/75" : "text-emas-ink";
  const labelClass = tone === "dark" ? "text-kapur/85" : "text-beton";
  const noteClass = tone === "dark" ? "text-kapur/60" : "text-abu";

  return (
    <dl
      className={cn("grid gap-y-8 lg:divide-x", gridClass, surfaceClass, dividerClass, className)}
    >
      {items.map((item) => (
        <div key={`${item.value}-${item.label}`} className="flex flex-col px-3 text-center sm:px-6">
          <dd className="flex items-baseline justify-center gap-1.5">
            <span className={cn("type-stat-giant", valueClass)}>{item.value}</span>
            {item.unit ? (
              <span className={cn("text-sm font-medium", unitClass)}>{item.unit}</span>
            ) : null}
          </dd>
          <dt className={cn("mt-2 text-sm font-medium", labelClass)}>{item.label}</dt>
          {item.note ? (
            <p className={cn("mx-auto mt-1 max-w-[22ch] text-xs leading-relaxed", noteClass)}>
              {item.note}
            </p>
          ) : null}
        </div>
      ))}
    </dl>
  );
}

/** Judul section rata kiri/tengah dengan hierarki tenang. */
export function SectionHeading({
  label,
  title,
  intro,
  tone = "light",
  align = "left",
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
    <div className={cn("max-w-2xl", align === "center" && "mx-auto text-center")}>
      {label ? <Eyebrow tone={tone}>{label}</Eyebrow> : null}
      <h2
        className={cn(
          "type-display-section",
          label && "mt-2",
          tone === "dark" ? "text-kapur" : "text-arang",
        )}
      >
        {title}
      </h2>
      {intro ? (
        <p className={cn("type-body-lead mt-3", tone === "dark" ? "text-kapur/75" : "text-abu")}>
          {intro}
        </p>
      ) : null}
    </div>
  );
}

/** Judul tengah tenang. */
export function CenteredTitle({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("text-center", className)}>
      <h2 className="type-display-section text-arang">{children}</h2>
    </div>
  );
}

/** Dipertahankan agar impor lama tetap aman. */
export function MeasureLine(_: { label: string; tone?: "light" | "dark"; className?: string }) {
  return null;
}

/** Penanda konten contoh — agar tidak dikira data asli. */
export function SampleBadge({ children = "Contoh ilustrasi" }: { children?: ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full bg-pasir px-3 py-1 text-xs font-medium text-bata">
      {children}
    </span>
  );
}
