import { Loader2 } from "lucide-react";
import { useEffect, useRef, useState, type MutableRefObject } from "react";

import {
  loadPannellum,
  PANNELLUM_STRINGS,
  type PannellumConfig,
  type PannellumViewer,
} from "@/lib/pannellum";
import { panoramaFov, portalFileUrl, versiAktif, type TurRuang } from "@/lib/portal-types";

/**
 * Tur virtual 360° (FR-W3) dengan Pannellum. Tiap ruangan = satu scene; titik navigasi
 * = hotspot scene. Viewer dibuat ulang bila versi milestone yang dipilih berubah.
 */
export function TourViewer({
  ruang,
  pilihan,
  scene,
  onSceneChange,
  viewerRef,
  className,
}: {
  ruang: TurRuang[];
  pilihan: Record<string, string>;
  /** Ruangan yang sedang ditampilkan (dikontrol dari luar). */
  scene: string;
  onSceneChange?: (id: string) => void;
  viewerRef?: MutableRefObject<PannellumViewer | null>;
  className?: string;
}) {
  const el = useRef<HTMLDivElement>(null);
  const viewer = useRef<PannellumViewer | null>(null);
  const sceneRef = useRef(scene);
  const onChange = useRef(onSceneChange);
  onChange.current = onSceneChange;
  const [status, setStatus] = useState<"memuat" | "siap" | "gagal">("memuat");

  const tampil = ruang.filter((r) => r.versi.length > 0);
  // Kunci konfigurasi: viewer hanya dibuat ulang bila panorama/titik benar-benar berubah.
  const key = JSON.stringify(
    tampil.map((r) => [r.id, r.nama, versiAktif(r, pilihan)?.id, r.titik]),
  );

  useEffect(() => {
    let cancelled = false;
    const first = tampil.some((r) => r.id === sceneRef.current)
      ? sceneRef.current
      : (tampil[0]?.id ?? "");
    if (!first || !el.current) return;
    setStatus("memuat");
    loadPannellum()
      .then((pannellum) => {
        if (cancelled || !el.current) return;
        const ids = new Set(tampil.map((r) => r.id));
        const config: PannellumConfig = {
          default: {
            firstScene: first,
            autoLoad: true,
            sceneFadeDuration: 600,
            showFullscreenCtrl: true,
            compass: false,
            strings: PANNELLUM_STRINGS,
          },
          scenes: Object.fromEntries(
            tampil.map((r) => {
              const v = versiAktif(r, pilihan)!;
              return [
                r.id,
                {
                  title: `${r.nama} · ${v.milestone}`,
                  type: "equirectangular" as const,
                  panorama: portalFileUrl(v.id),
                  ...panoramaFov(v),
                  hotSpots: r.titik
                    .filter((t) => ids.has(t.keRuang))
                    .map((t) => ({
                      id: t.id,
                      pitch: t.pitch,
                      yaw: t.yaw,
                      type: "scene" as const,
                      sceneId: t.keRuang,
                      text: `Ke ${tampil.find((x) => x.id === t.keRuang)?.nama ?? "ruangan lain"}`,
                    })),
                },
              ];
            }),
          ),
        };
        const v = pannellum.viewer(el.current, config);
        viewer.current = v;
        if (viewerRef) viewerRef.current = v;
        v.on("load", () => !cancelled && setStatus("siap"));
        v.on("error", () => !cancelled && setStatus("gagal"));
        v.on("scenechange", (id) => {
          sceneRef.current = String(id);
          onChange.current?.(String(id));
        });
      })
      .catch(() => !cancelled && setStatus("gagal"));
    return () => {
      cancelled = true;
      viewer.current?.destroy();
      viewer.current = null;
      if (viewerRef) viewerRef.current = null;
    };
    // `key` mewakili ruang & pilihan versi.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  // Perpindahan ruangan dari tombol di luar viewer.
  useEffect(() => {
    if (scene && viewer.current && scene !== sceneRef.current) {
      sceneRef.current = scene;
      viewer.current.loadScene(scene);
    }
  }, [scene]);

  return (
    <div className={className}>
      <div className="relative h-full w-full overflow-hidden rounded-lg bg-arang">
        <div ref={el} className="h-full w-full" data-testid="tur-viewer" data-status={status} />
        {status === "memuat" && (
          <p className="pointer-events-none absolute inset-0 grid place-items-center text-sm text-kapur/80">
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> Memuat tur 360°…
            </span>
          </p>
        )}
      </div>
    </div>
  );
}
