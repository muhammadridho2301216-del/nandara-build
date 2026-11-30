import { Plus, Trash2 } from "lucide-react";

import {
  bobotIssues,
  formatPersen,
  newItemId,
  persenPekerjaan,
  persenProyek,
  totalBobot,
  type ClientProjectInput,
} from "@/lib/portal-types";
import { cn } from "@/lib/utils";

import { Btn, inputCls } from "./ui";

type PekerjaanInput = ClientProjectInput["pekerjaan"][number];

/** Angka dari input bobot; kosong → 0 (ditolak validasi). */
const num = (v: string) => {
  const n = Number(v.replace(",", "."));
  return Number.isFinite(n) ? n : 0;
};

function BobotInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="relative">
      <input
        aria-label={label}
        type="number"
        inputMode="decimal"
        step="0.01"
        min={0}
        max={100}
        value={value}
        onChange={(e) => onChange(num(e.target.value))}
        className={`${inputCls} tabular pr-8 text-right`}
      />
      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-abu">
        %
      </span>
    </div>
  );
}

/**
 * Isian progres fisik berbobot (FR-W1): pekerjaan berbobot % proyek, tiap pekerjaan berisi
 * sub-pekerjaan berbobot % pekerjaan dengan status selesai/belum. Persen dihitung otomatis.
 */
export function ProgressEditor({
  value,
  onChange,
}: {
  value: PekerjaanInput[];
  onChange: (v: PekerjaanInput[]) => void;
}) {
  const issues = bobotIssues(value);
  const total = totalBobot(value);
  const setAt = (i: number, patch: Partial<PekerjaanInput>) =>
    onChange(value.map((p, k) => (k === i ? { ...p, ...patch } : p)));

  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-3 rounded-md bg-pasir px-4 py-3">
        <span className="text-sm text-beton">Progres proyek (otomatis)</span>
        <span className="tabular text-2xl text-arang" data-testid="progres-proyek">
          {formatPersen(persenProyek(value))}%
        </span>
      </div>

      <div className="mt-4 space-y-4">
        {value.map((p, i) => {
          const subTotal = totalBobot(p.sub);
          return (
            <div key={p.id} className="rounded-md border border-batu p-4">
              <div className="grid gap-2 sm:grid-cols-[1fr_8rem_9rem_auto] sm:items-center">
                <input
                  aria-label={`Nama pekerjaan ${i + 1}`}
                  className={inputCls}
                  value={p.nama}
                  placeholder="mis. Pekerjaan struktur"
                  onChange={(e) => setAt(i, { nama: e.target.value })}
                />
                <BobotInput
                  label={`Bobot pekerjaan ${i + 1}`}
                  value={p.bobot}
                  onChange={(bobot) => setAt(i, { bobot })}
                />
                <p className="text-sm text-abu sm:text-right">
                  Selesai{" "}
                  <span className="tabular text-arang" data-testid={`persen-pekerjaan-${i + 1}`}>
                    {formatPersen(persenPekerjaan(p))}%
                  </span>
                </p>
                <Btn
                  variant="danger"
                  aria-label={`Hapus pekerjaan ${i + 1}`}
                  onClick={() => onChange(value.filter((_, k) => k !== i))}
                >
                  <Trash2 className="h-4 w-4" />
                </Btn>
              </div>

              <ul className="mt-3 space-y-2 border-l border-garis pl-3 sm:ml-2 sm:pl-4">
                {p.sub.map((s, j) => {
                  const setSub = (patch: Partial<typeof s>) =>
                    setAt(i, { sub: p.sub.map((x, k) => (k === j ? { ...x, ...patch } : x)) });
                  const tag = `${i + 1}.${j + 1}`;
                  return (
                    <li
                      key={s.id}
                      className="grid grid-cols-[auto_1fr] items-center gap-2 sm:grid-cols-[auto_1fr_8rem_auto]"
                    >
                      <input
                        type="checkbox"
                        aria-label={`Selesai sub ${tag}`}
                        checked={s.selesai}
                        onChange={(e) => setSub({ selesai: e.target.checked })}
                        className="h-5 w-5 accent-[var(--color-emas-ink)]"
                      />
                      <input
                        aria-label={`Sub ${tag}`}
                        className={inputCls}
                        value={s.nama}
                        placeholder="mis. Pengecoran sloof"
                        onChange={(e) => setSub({ nama: e.target.value })}
                      />
                      <div className="col-start-2 sm:col-start-auto">
                        <BobotInput
                          label={`Bobot sub ${tag}`}
                          value={s.bobot}
                          onChange={(bobot) => setSub({ bobot })}
                        />
                      </div>
                      <Btn
                        variant="danger"
                        className="col-start-2 justify-self-start sm:col-start-auto"
                        aria-label={`Hapus sub ${tag}`}
                        onClick={() => setAt(i, { sub: p.sub.filter((_, k) => k !== j) })}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Btn>
                    </li>
                  );
                })}
              </ul>
              <div className="mt-3 flex flex-wrap items-center justify-between gap-2 sm:ml-2">
                <Btn
                  variant="ghost"
                  onClick={() =>
                    setAt(i, {
                      sub: [
                        ...p.sub,
                        {
                          id: newItemId(),
                          nama: "",
                          // Usulkan sisa bobot agar total cepat 100%.
                          bobot: Math.max(0, Math.round((100 - subTotal) * 100) / 100),
                          selesai: false,
                        },
                      ],
                    })
                  }
                >
                  <Plus className="h-4 w-4" aria-hidden /> Tambah sub-pekerjaan
                </Btn>
                <span
                  className={cn(
                    "tabular text-sm",
                    p.sub.length > 0 && subTotal !== 100 ? "text-danger" : "text-abu",
                  )}
                >
                  Total bobot sub {formatPersen(subTotal)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <Btn
          variant="ghost"
          onClick={() =>
            onChange([
              ...value,
              {
                id: newItemId(),
                nama: "",
                bobot: Math.max(0, Math.round((100 - total) * 100) / 100),
                sub: [],
              },
            ])
          }
        >
          <Plus className="h-4 w-4" aria-hidden /> Tambah pekerjaan
        </Btn>
        {value.length > 0 && (
          <span
            className={cn("tabular text-sm", total !== 100 ? "text-danger" : "text-abu")}
            data-testid="total-bobot"
          >
            Total bobot pekerjaan {formatPersen(total)}%
          </span>
        )}
      </div>

      {issues.length > 0 && (
        <div role="status" className="mt-4 rounded-md bg-danger/10 p-4 text-sm text-danger">
          <p className="font-medium">Bobot belum valid — proyek belum bisa disimpan:</p>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {issues.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
