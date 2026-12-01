import { useId } from "react";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

/**
 * Filter kategori satu state untuk dua tampilan (design.md §16.1):
 * di HP (< sm) satu dropdown Select full-width berlabel konteks supaya opsi
 * yang bertambah tidak menumpuk; di sm ke atas baris pill seperti semula.
 */
export function CategoryFilter({
  options,
  value,
  onChange,
  label,
  groupLabel,
}: {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  /** Label konteks yang terlihat di atas dropdown HP, mis. "Kategori". */
  label: string;
  /** aria-label grup pill desktop, mis. "Filter kategori". */
  groupLabel: string;
}) {
  const triggerId = useId();
  return (
    <>
      <div className="mb-10 sm:hidden">
        <label htmlFor={triggerId} className="mb-2 block text-sm font-medium text-arang">
          {label}
        </label>
        <Select value={value} onValueChange={onChange}>
          <SelectTrigger
            id={triggerId}
            aria-label={label}
            className="h-12 rounded-full border-batu bg-white px-4 text-[0.9375rem] text-arang shadow-none"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {options.map((o) => (
              <SelectItem key={o} value={o}>
                {o}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mb-10 hidden flex-wrap gap-2 sm:flex" role="group" aria-label={groupLabel}>
        {options.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={value === o}
            onClick={() => onChange(o)}
            className={cn(
              "rounded-full border px-4 py-2 text-sm transition-colors",
              value === o
                ? "border-arang bg-arang text-kapur"
                : "border-batu bg-white text-beton hover:border-abu",
            )}
          >
            {o}
          </button>
        ))}
      </div>
    </>
  );
}
