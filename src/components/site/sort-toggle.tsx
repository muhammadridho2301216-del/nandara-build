import { cn } from "@/lib/utils";

export type Urut = "terbaru" | "terlama";

/** Pilihan urutan galeri (dipakai admin & /pantau). */
export function SortToggle({ value, onChange }: { value: Urut; onChange: (v: Urut) => void }) {
  return (
    <div role="group" aria-label="Urutkan galeri" className="flex rounded-md bg-pasir p-1 text-sm">
      {(["terbaru", "terlama"] as const).map((u) => (
        <button
          key={u}
          type="button"
          aria-pressed={value === u}
          onClick={() => onChange(u)}
          className={cn(
            "rounded px-3 py-1.5 capitalize",
            value === u ? "bg-white text-arang" : "text-abu",
          )}
        >
          {u}
        </button>
      ))}
    </div>
  );
}
