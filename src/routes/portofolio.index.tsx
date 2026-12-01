import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useMemo, useState } from "react";

import { CategoryFilter } from "@/components/site/category-filter";
import { GoldButton, Section } from "@/components/site/nandara";
import { CtaBand, PageHero } from "@/components/site/page-hero";
import { ProjectCard } from "@/components/site/project-card";
import { SITE, waLink } from "@/content/site";
import { getPublishedProjects } from "@/lib/content.functions";

/** Maks kartu per seksi kategori pada tampilan "Semua" agar halaman tetap ringkas (§16.2). */
const MAX_PER_SECTION = 6;

export const Route = createFileRoute("/portofolio/")({
  head: () => ({
    meta: [
      { title: `Portofolio Proyek Bangun & Renovasi | ${SITE.name}` },
      {
        name: "description",
        content:
          "Proyek bangun rumah dan renovasi Nandara Build di Jawa Timur: foto sebelum-sesudah, lokasi, luas, dan durasi pengerjaan.",
      },
    ],
  }),
  loader: () => getPublishedProjects(),
  component: PortofolioPage,
});

function PortofolioPage() {
  const projects = Route.useLoaderData();
  const [filter, setFilter] = useState<string>("Semua");
  const types = useMemo(() => ["Semua", ...new Set(projects.map((p) => p.jenis))], [projects]);
  // Proyek dikelompokkan per jenis pekerjaan (§16.2): satu seksi per kategori yang
  // punya proyek terbit. Filter satu kategori = hanya seksi itu yang tampil.
  const groups = useMemo(
    () =>
      types
        .slice(1)
        .filter((jenis) => filter === "Semua" || filter === jenis)
        .map((jenis) => ({ jenis, items: projects.filter((p) => p.jenis === jenis) }))
        .filter((g) => g.items.length > 0),
    [projects, types, filter],
  );

  return (
    <>
      <PageHero
        label="Portofolio"
        title="Hasil kerja kami"
        intro="Proyek bangun dan renovasi yang sudah kami selesaikan, lengkap dengan foto sebelum dan sesudah."
      />

      <Section inner="pt-10 md:pt-14">
        {projects.length === 0 ? (
          <div className="mx-auto max-w-xl rounded-xl bg-white p-10 text-center">
            <p className="text-xl text-arang">Portofolio sedang kami lengkapi</p>
            <p className="mt-3 text-[0.9375rem] leading-relaxed text-abu">
              Ingin melihat contoh proyek yang mirip dengan rencana Anda? Kami kirimkan foto dan
              datanya lewat WhatsApp.
            </p>
            <GoldButton href={waLink("contoh proyek")} className="mt-6">
              Minta contoh proyek
            </GoldButton>
          </div>
        ) : (
          <>
            {types.length > 2 && (
              <CategoryFilter
                options={types}
                value={filter}
                onChange={setFilter}
                label="Jenis pekerjaan"
                groupLabel="Filter jenis pekerjaan"
              />
            )}
            {groups.map((g) => {
              const capped = filter === "Semua" && g.items.length > MAX_PER_SECTION;
              const items = capped ? g.items.slice(0, MAX_PER_SECTION) : g.items;
              return (
                <section key={g.jenis} aria-label={g.jenis} className="mt-12 first:mt-10">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="label-mono text-emas-ink">{g.jenis}</h2>
                    <p className="text-sm text-abu">{g.items.length} proyek</p>
                  </div>
                  <div className="mt-5 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
                    {items.map((p, i) => (
                      <ProjectCard key={p.id} project={p} priority={i < 3} />
                    ))}
                  </div>
                  {capped && (
                    <button
                      type="button"
                      onClick={() => setFilter(g.jenis)}
                      className="mt-7 inline-flex items-center gap-1.5 text-sm font-semibold text-emas-ink transition-colors hover:text-arang"
                    >
                      Lihat semua {g.jenis}
                      <ArrowRight className="h-4 w-4" aria-hidden />
                    </button>
                  )}
                </section>
              );
            })}
          </>
        )}
      </Section>

      <CtaBand title="Rencanakan proyek Anda" body="Survei dan konsultasi gratis, tanpa kewajiban.">
        <GoldButton href={waLink("konsultasi & survei gratis")}>Konsultasi Gratis</GoldButton>
      </CtaBand>
    </>
  );
}
