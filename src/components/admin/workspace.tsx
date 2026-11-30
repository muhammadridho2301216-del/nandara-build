import { Lock } from "lucide-react";
import { useState, type FormEvent, type ReactNode } from "react";

import { ACTIVITY_LABEL, type ActivityType } from "@/lib/activity";
import { formatPersen, portalFileUrl } from "@/lib/portal-types";
import { cn, formatRupiah } from "@/lib/utils";
import {
  TERMIN_KELAS_LABEL,
  WS_LABEL,
  type Tone,
  type WorkspaceData,
  type WsArsip,
  type WsKalender,
  type WsSection,
} from "@/lib/workspace";
import { adminSetIzinTayang } from "@/lib/workspace.functions";

import { Btn, Field, inputCls } from "./ui";

const TONE: Record<Tone, string> = {
  hijau: "bg-[#dcefe2] text-[#1f5a35]",
  kuning: "bg-emas/25 text-[#5c4415]",
  merah: "bg-bata/15 text-bata",
  abu: "bg-batu/60 text-abu",
};
const BAR: Record<Tone, string> = {
  hijau: "bg-[#3f8a5a]",
  kuning: "bg-emas",
  merah: "bg-bata",
  abu: "bg-abu/50",
};

function tgl(d: string, long = false) {
  if (!d) return "–";
  return new Date(`${d}T00:00:00`).toLocaleDateString("id-ID", {
    day: "numeric",
    month: long ? "long" : "short",
    year: "numeric",
  });
}

function Panel({ id, children }: { id: WsSection; children: ReactNode }) {
  return (
    <section
      aria-labelledby={`ws-${id}`}
      className="rounded-xl bg-white p-5 sm:p-8"
      data-testid={`ws-${id}`}
    >
      <h2 id={`ws-${id}`} className="text-2xl font-normal tracking-[-0.02em] text-arang">
        {WS_LABEL[id]}
      </h2>
      <div className="mt-5">{children}</div>
    </section>
  );
}

function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className={cn("rounded-full px-2.5 py-1 text-xs font-medium", TONE[tone])}>
      {children}
    </span>
  );
}

/** Workspace gabungan (FR-W9–W14). Bagian yang tampil = yang dikirim server untuk jabatan ini. */
export function Workspace({ data }: { data: WorkspaceData }) {
  return (
    <div>
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <h1 className="text-[2rem] font-normal tracking-[-0.02em] text-arang">Workspace</h1>
        <p className="inline-flex items-center gap-1.5 text-sm text-abu">
          <Lock className="h-4 w-4" aria-hidden /> Internal — tidak dibuka ke klien
        </p>
      </div>
      <div className="mt-6 space-y-6">
        {data.proyek && <ProyekAktif items={data.proyek} />}
        {data.termin && <Termin data={data.termin} />}
        {data.kalender && <Kalender data={data.kalender} today={data.today} />}
        {data.feed && <Feed data={data.feed} />}
        {data.arsip && <Arsip items={data.arsip} bolehIzin={data.bolehIzin} />}
        {data.sections.length === 0 && (
          <p className="rounded-xl bg-white p-10 text-center text-abu">
            Jabatan Anda tidak memiliki bagian workspace.
          </p>
        )}
      </div>
    </div>
  );
}

/* ───────────── FR-W9 + FR-W10 ───────────── */
function ProyekAktif({ items }: { items: NonNullable<WorkspaceData["proyek"]> }) {
  const count = (t: Tone) => items.filter((p) => p.jadwal.tone === t).length;
  return (
    <Panel id="proyek">
      <p className="text-sm text-abu" data-testid="ws-proyek-ringkas">
        {items.length} proyek aktif · {count("hijau")} sesuai jadwal · {count("kuning")} perlu
        perhatian · {count("merah")} terlambat
        {count("abu") ? ` · ${count("abu")} jadwal belum diisi` : ""}
      </p>
      {items.length === 0 ? (
        <p className="mt-4 text-[0.9375rem] text-abu">Belum ada proyek berjalan.</p>
      ) : (
        <ul className="mt-4 divide-y divide-batu">
          {items.map((p) => (
            <li
              key={p.id}
              data-testid="ws-proyek-item"
              className="grid gap-3 py-4 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr_auto] lg:items-center"
            >
              <div className="min-w-0">
                <p className="text-[1.0625rem] text-arang">{p.judul}</p>
                <p className="text-sm text-abu">
                  {p.namaKlien}
                  {p.lokasi ? ` · ${p.lokasi}` : ""}
                </p>
              </div>
              <div className="text-sm">
                <p className="text-arang">PM: {p.pm || "Belum ditentukan"}</p>
                <p className="text-abu">{p.tim || "Tim belum ditentukan"}</p>
              </div>
              <div className="text-sm">
                <p className="text-arang">{p.tahapan.nama}</p>
                <p className="text-abu">
                  {p.tahapan.total ? `${p.tahapan.selesai}/${p.tahapan.total} tahapan selesai` : ""}
                  {p.target ? `${p.tahapan.total ? " · " : ""}target ${tgl(p.target)}` : ""}
                </p>
              </div>
              <div>
                <div className="flex items-baseline justify-between text-sm">
                  <span className="tabular text-arang">{formatPersen(p.progres)}%</span>
                  {p.jadwal.rencana !== null && (
                    <span className="tabular text-xs text-abu">
                      rencana {formatPersen(p.jadwal.rencana)}%
                    </span>
                  )}
                </div>
                <div className="relative mt-1.5 h-2 overflow-hidden rounded-full bg-pasir">
                  <div
                    className={cn("h-full", BAR[p.jadwal.tone])}
                    style={{ width: `${p.progres}%` }}
                  />
                  {p.jadwal.rencana !== null && (
                    <span
                      aria-hidden
                      className="absolute top-0 h-full w-0.5 bg-arang"
                      style={{ left: `${Math.min(p.jadwal.rencana, 99.5)}%` }}
                    />
                  )}
                </div>
              </div>
              <div className="lg:text-right">
                <Badge tone={p.jadwal.tone}>
                  {p.jadwal.label}
                  {p.jadwal.selisih !== null && p.jadwal.tone !== "hijau"
                    ? ` (${p.jadwal.selisih > 0 ? "+" : ""}${formatPersen(p.jadwal.selisih)} poin)`
                    : ""}
                </Badge>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-xs text-abu">
        Rencana = progres yang seharusnya tercapai hari ini bila pekerjaan berjalan rata dari
        tanggal mulai ke target (garis tipis pada bar). Hijau: tertinggal &lt; 5 poin · Kuning: 5–15
        poin · Merah: &gt; 15 poin atau target sudah lewat.
      </p>
    </Panel>
  );
}

/* ───────────── FR-W11 ───────────── */
function Termin({ data }: { data: NonNullable<WorkspaceData["termin"]> }) {
  const tiles = (["masuk", "jatuh_tempo", "menunggak", "belum"] as const).map((k) => ({
    k,
    ...data.total[k],
  }));
  return (
    <Panel id="termin">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {tiles.map((t) => (
          <div
            key={t.k}
            data-testid={`ws-termin-${t.k}`}
            className={cn(
              "rounded-md p-4",
              t.k === "menunggak" && t.jumlah ? "bg-bata/10" : "bg-pasir",
            )}
          >
            <p className="text-sm text-beton">{TERMIN_KELAS_LABEL[t.k]}</p>
            <p
              className={cn(
                "tabular mt-1 text-xl",
                t.k === "menunggak" && t.jumlah ? "text-bata" : "text-arang",
              )}
            >
              {formatRupiah(t.nominal)}
            </p>
            <p className="text-xs text-abu">{t.jumlah} termin</p>
          </div>
        ))}
      </div>

      <h3 className="mt-6 text-lg text-arang">Perlu ditindaklanjuti</h3>
      {data.tindakLanjut.length === 0 ? (
        <p className="mt-2 text-sm text-abu">Tidak ada termin jatuh tempo atau menunggak.</p>
      ) : (
        <ul className="mt-2 divide-y divide-batu">
          {data.tindakLanjut.map((t, i) => (
            <li
              key={`${t.proyekId}-${i}`}
              data-testid="ws-termin-item"
              className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
            >
              <div className="min-w-0">
                <p className="text-arang">{t.label}</p>
                <p className="text-abu">
                  {t.judul} · {t.tanggal ? tgl(t.tanggal) : "tanpa tanggal"} ·{" "}
                  {t.status === "ditagih" ? "Sudah ditagih" : "Belum ditagih"}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="tabular text-arang">{formatRupiah(t.nominal)}</span>
                <Badge tone={t.kelas === "menunggak" ? "merah" : "kuning"}>
                  {t.kelas === "menunggak"
                    ? `Menunggak ${t.hariTelat} hari`
                    : TERMIN_KELAS_LABEL[t.kelas]}
                </Badge>
              </div>
            </li>
          ))}
        </ul>
      )}

      <h3 className="mt-6 text-lg text-arang">Per proyek</h3>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full min-w-[40rem] text-sm">
          <thead>
            <tr className="border-b border-batu text-left text-xs text-abu">
              <th className="py-2 font-normal">Proyek</th>
              <th className="py-2 text-right font-normal">Nilai kontrak</th>
              <th className="py-2 text-right font-normal">Sudah masuk</th>
              <th className="py-2 text-right font-normal">Jatuh tempo</th>
              <th className="py-2 text-right font-normal">Menunggak</th>
              <th className="py-2 text-right font-normal">Sisa</th>
            </tr>
          </thead>
          <tbody className="tabular">
            {data.perProyek.map((p) => (
              <tr key={p.id} className="border-b border-batu/60">
                <td className="py-2 text-arang">{p.judul}</td>
                <td className="py-2 text-right">
                  {p.nilaiKontrak ? formatRupiah(p.nilaiKontrak) : "–"}
                </td>
                <td className="py-2 text-right">{formatRupiah(p.masuk)}</td>
                <td className="py-2 text-right">{formatRupiah(p.jatuhTempo)}</td>
                <td className={cn("py-2 text-right", p.menunggak ? "text-bata" : "")}>
                  {formatRupiah(p.menunggak)}
                </td>
                <td className="py-2 text-right">{formatRupiah(p.sisa)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-abu">
        Tanggal termin dibaca sebagai tanggal jatuh tempo. Menunggak = belum lunas dan tanggalnya
        sudah lewat; jatuh tempo = sudah ditagih atau jatuh tempo hari ini.
      </p>
    </Panel>
  );
}

/* ───────────── FR-W12 ───────────── */
function Kalender({ data, today }: { data: WsKalender; today: string }) {
  // Jendela 6 bulan: bulan lalu s.d. 4 bulan ke depan.
  const [y, m] = today.split("-").map(Number) as [number, number];
  const start = Date.UTC(y, m - 2, 1);
  const end = Date.UTC(y, m + 4, 1);
  const months = Array.from({ length: 6 }, (_, i) => new Date(Date.UTC(y, m - 2 + i, 1)));
  const pos = (d: string) =>
    Math.min(100, Math.max(0, ((Date.parse(`${d}T00:00:00Z`) - start) / (end - start)) * 100));
  const todayPos = pos(today);

  return (
    <Panel id="kalender">
      <div className="overflow-x-auto">
        <div className="min-w-[42rem]">
          <div className="grid grid-cols-[13rem_1fr] text-xs text-abu">
            <span />
            <div className="grid grid-cols-6 border-b border-batu">
              {months.map((d) => (
                <span key={d.toISOString()} className="border-l border-batu/60 px-1.5 py-1.5">
                  {d.toLocaleDateString("id-ID", {
                    month: "short",
                    year: "numeric",
                    timeZone: "UTC",
                  })}
                </span>
              ))}
            </div>
          </div>
          <ul>
            {data.proyek.map((p) => {
              const ada = p.mulai && p.target;
              const left = ada ? pos(p.mulai) : 0;
              const width = ada ? Math.max(1, pos(p.target) - left) : 0;
              return (
                <li
                  key={p.id}
                  data-testid="ws-kalender-item"
                  className="grid grid-cols-[13rem_1fr] items-center border-b border-batu/60 py-2"
                >
                  <div className="min-w-0 pr-3 text-sm">
                    <p className="truncate text-arang">{p.judul}</p>
                    <p className="truncate text-xs text-abu">
                      {p.tim || "Tim belum ditentukan"}
                      {p.pm ? ` · ${p.pm}` : ""}
                    </p>
                  </div>
                  <div className="relative h-6">
                    <span
                      aria-hidden
                      className="absolute top-0 h-full w-px bg-arang/60"
                      style={{ left: `${todayPos}%` }}
                    />
                    {ada ? (
                      <span
                        className={cn("absolute top-1 h-4 rounded-sm", BAR[p.tone])}
                        style={{ left: `${left}%`, width: `${width}%` }}
                        title={`${tgl(p.mulai)} – ${tgl(p.target)}`}
                      />
                    ) : (
                      <span className="absolute left-2 top-1 text-xs text-abu">
                        Jadwal belum diisi
                      </span>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      {data.proyek.length === 0 && <p className="text-sm text-abu">Belum ada proyek berjalan.</p>}

      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div>
          <h3 className="text-lg text-arang">Beban tim lapangan</h3>
          <ul className="mt-2 divide-y divide-batu text-sm">
            {data.tim.map((t) => (
              <li key={t.nama} data-testid="ws-tim-item" className="py-2.5">
                <p className="flex justify-between gap-3">
                  <span className="text-arang">{t.nama}</span>
                  <span className="tabular text-beton">{t.jumlah} proyek</span>
                </p>
                <p className="truncate text-xs text-abu">{t.proyek.join(", ")}</p>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="text-lg text-arang">Proyek per Project Manager</h3>
          <ul className="mt-2 divide-y divide-batu text-sm">
            {data.pm.map((p) => (
              <li key={p.nama} className="flex justify-between gap-3 py-2.5">
                <span className="text-arang">{p.nama}</span>
                <span className="tabular text-beton">{p.jumlah} proyek</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Panel>
  );
}

/* ───────────── FR-W13 ───────────── */
function Feed({ data }: { data: NonNullable<WorkspaceData["feed"]> }) {
  return (
    <Panel id="feed">
      <h3 className="text-lg text-arang">Foto terbaru</h3>
      {data.foto.length === 0 ? (
        <p className="mt-2 text-sm text-abu">Belum ada foto dari proyek berjalan.</p>
      ) : (
        <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
          {data.foto.map((f) => (
            <li key={f.id} data-testid="ws-feed-foto">
              <a
                href={portalFileUrl(f.id)}
                target="_blank"
                rel="noreferrer"
                className="block overflow-hidden rounded-md bg-pasir"
              >
                <img
                  src={portalFileUrl(f.id, { w: 400 })}
                  alt={`Foto ${f.proyek}`}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover"
                />
              </a>
              <p className="mt-1 truncate text-xs text-arang">{f.proyek}</p>
              <p className="font-mono text-xs text-abu">{tgl(f.tanggal)}</p>
            </li>
          ))}
        </ul>
      )}
      <h3 className="mt-6 text-lg text-arang">Aktivitas terbaru</h3>
      {data.aktivitas.length === 0 ? (
        <p className="mt-2 text-sm text-abu">Belum ada aktivitas.</p>
      ) : (
        <ol className="mt-2 divide-y divide-batu text-sm">
          {data.aktivitas.map((e) => (
            <li
              key={e.id}
              data-testid="ws-feed-item"
              className="grid gap-1 py-3 sm:grid-cols-[10rem_12rem_1fr] sm:gap-4"
            >
              <span className="font-mono text-xs text-abu">
                {new Date(e.createdAt).toLocaleString("id-ID", {
                  day: "numeric",
                  month: "short",
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
              <span className="truncate text-arang">{e.proyek}</span>
              <span className="text-beton">
                <span className="mr-2 rounded-full bg-pasir px-2 py-0.5 text-xs text-arang">
                  {ACTIVITY_LABEL[e.aksi as ActivityType] ?? e.aksi}
                </span>
                {e.ringkasan} <span className="text-xs text-abu">— {e.actorNama}</span>
              </span>
            </li>
          ))}
        </ol>
      )}
    </Panel>
  );
}

/* ───────────── FR-W14 ───────────── */
function Arsip({ items: initial, bolehIzin }: { items: WsArsip; bolehIzin: boolean }) {
  const [items, setItems] = useState(initial);
  return (
    <Panel id="arsip">
      <p
        role="note"
        className="rounded-md bg-bata/10 p-4 text-sm leading-relaxed text-bata"
        data-testid="ws-arsip-aturan"
      >
        <strong>Internal.</strong> Arsip ini sumber bahan portofolio & konten, bukan untuk
        dipublikasikan langsung. Bahan proyek spesifik klien hanya boleh tayang publik setelah ada{" "}
        <strong>izin tertulis Direktur</strong>.
      </p>
      {items.length === 0 ? (
        <p className="mt-4 text-[0.9375rem] text-abu">Belum ada proyek berstatus selesai.</p>
      ) : (
        <ul className="mt-4 space-y-4">
          {items.map((p) => (
            <ArsipItem
              key={p.id}
              p={p}
              bolehIzin={bolehIzin}
              onIzin={(izinTayang) =>
                setItems((xs) => xs.map((x) => (x.id === p.id ? { ...x, izinTayang } : x)))
              }
            />
          ))}
        </ul>
      )}
    </Panel>
  );
}

function ArsipItem({
  p,
  bolehIzin,
  onIzin,
}: {
  p: WsArsip[number];
  bolehIzin: boolean;
  onIzin: (izin: WsArsip[number]["izinTayang"]) => void;
}) {
  const [form, setForm] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function simpan(izin: { tanggal: string; catatan: string } | null) {
    setBusy(true);
    setError("");
    try {
      const res = await adminSetIzinTayang({ data: { id: p.id, izin } });
      onIzin(res.izinTayang);
      setForm(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal menyimpan");
    } finally {
      setBusy(false);
    }
  }

  return (
    <li className="rounded-md border border-batu p-4" data-testid="ws-arsip-item">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <p className="text-[1.0625rem] text-arang">{p.judul}</p>
          <p className="text-sm text-abu">
            {p.namaKlien ? `${p.namaKlien} · ` : ""}
            {p.lokasi || "Lokasi –"} · {tgl(p.mulai)} – {tgl(p.target)}
          </p>
          <p className="tabular mt-1 text-sm text-beton">
            {p.foto} foto · {p.video} video · {p.panorama} panorama 360°
          </p>
        </div>
        <div className="lg:text-right">
          {p.izinTayang ? (
            <Badge tone="hijau">Izin tertulis Direktur · {tgl(p.izinTayang.tanggal)}</Badge>
          ) : (
            <Badge tone="merah">Belum ada izin tayang publik</Badge>
          )}
          {p.izinTayang && (
            <p className="mt-1 text-xs text-abu">
              {p.izinTayang.catatan} — dicatat {p.izinTayang.oleh}
            </p>
          )}
        </div>
      </div>
      {p.sampel.length > 0 && (
        <ul className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
          {p.sampel.map((id) => (
            <li key={id}>
              <a
                href={portalFileUrl(id)}
                target="_blank"
                rel="noreferrer"
                className="block overflow-hidden rounded-md bg-pasir"
              >
                <img
                  src={portalFileUrl(id, { w: 400 })}
                  alt={`Bahan ${p.judul}`}
                  loading="lazy"
                  className="aspect-square w-full object-cover"
                />
              </a>
            </li>
          ))}
        </ul>
      )}
      {bolehIzin && (
        <div className="mt-3">
          {form ? (
            <IzinForm busy={busy} onCancel={() => setForm(false)} onSubmit={simpan} />
          ) : (
            <div className="flex flex-wrap gap-2">
              <Btn variant="ghost" onClick={() => setForm(true)}>
                {p.izinTayang ? "Perbarui izin tertulis" : "Catat izin tertulis Direktur"}
              </Btn>
              {p.izinTayang && (
                <Btn
                  variant="danger"
                  disabled={busy}
                  onClick={() => {
                    if (confirm("Cabut catatan izin tayang publik untuk proyek ini?"))
                      void simpan(null);
                  }}
                >
                  Cabut izin
                </Btn>
              )}
            </div>
          )}
          {error && (
            <p role="alert" className="mt-2 text-sm text-danger">
              {error}
            </p>
          )}
        </div>
      )}
    </li>
  );
}

function IzinForm({
  busy,
  onCancel,
  onSubmit,
}: {
  busy: boolean;
  onCancel: () => void;
  onSubmit: (izin: { tanggal: string; catatan: string }) => void;
}) {
  const [tanggal, setTanggal] = useState("");
  const [catatan, setCatatan] = useState("");
  return (
    <form
      onSubmit={(e: FormEvent) => {
        e.preventDefault();
        onSubmit({ tanggal, catatan });
      }}
      className="grid gap-3 rounded-md bg-pasir/60 p-3 sm:grid-cols-[11rem_1fr_auto] sm:items-end"
    >
      <Field label="Tanggal surat izin">
        <input
          type="date"
          required
          className={inputCls}
          value={tanggal}
          onChange={(e) => setTanggal(e.target.value)}
        />
      </Field>
      <Field label="Nomor / keterangan surat">
        <input
          required
          minLength={3}
          maxLength={300}
          className={inputCls}
          value={catatan}
          onChange={(e) => setCatatan(e.target.value)}
          placeholder="mis. Surat izin No. 012/NB/XI/2026, ditandatangani klien"
        />
      </Field>
      <div className="flex gap-2">
        <Btn type="submit" disabled={busy}>
          Simpan
        </Btn>
        <Btn variant="ghost" onClick={onCancel}>
          Batal
        </Btn>
      </div>
    </form>
  );
}
