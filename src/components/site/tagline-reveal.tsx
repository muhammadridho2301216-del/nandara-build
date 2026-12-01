import { useEffect, useRef, useState } from "react";

const LINES = [
  "Dari gambar kerja dan rincian RAB yang terbuka sampai serah terima kunci,",
  "setiap rupiah dan progres pembangunan bisa Anda periksa sendiri.",
];

const WORDS = LINES.flatMap((line, lineIdx) =>
  line.split(" ").map((text, wordIdx) => ({
    id: `${lineIdx}-${wordIdx}`,
    text,
  })),
);

/**
 * Tagline reveal section (landing-page-design B11):
 * Setiap kata beralih dari warna redup ke warna penuh satu per satu saat di-scroll.
 */
export function TaglineReveal() {
  const [active, setActive] = useState<Record<string, boolean>>({});
  const refs = useRef<Map<string, HTMLSpanElement>>(new Map());

  useEffect(() => {
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      const all: Record<string, boolean> = {};
      for (const w of WORDS) all[w.id] = true;
      setActive(all);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const revealed: string[] = [];
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const id = entry.target.getAttribute("data-word-id");
            if (id) revealed.push(id);
            observer.unobserve(entry.target);
          }
        }
        if (revealed.length > 0) {
          setActive((prev) => {
            const next = { ...prev };
            for (const id of revealed) next[id] = true;
            return next;
          });
        }
      },
      { rootMargin: "0px 0px -20% 0px", threshold: 0.2 },
    );

    refs.current.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section aria-label="Pernyataan komitmen Nandara Build" className="px-6 py-20 sm:px-8 md:py-24">
      <p className="heading-2 mx-auto flex max-w-[680px] flex-wrap justify-center gap-x-3 gap-y-2 text-center text-arang">
        {WORDS.map((word) => (
          <span
            key={word.id}
            data-word-id={word.id}
            ref={(el) => {
              if (el) refs.current.set(word.id, el);
              else refs.current.delete(word.id);
            }}
            className="transition-opacity duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
            style={{ opacity: active[word.id] ? 1 : 0.28 }}
          >
            {word.text}
          </span>
        ))}
      </p>
    </section>
  );
}
