/**
 * Pemuat Pannellum (viewer panorama open-source, MIT — PRD 19.4). Dimuat lazy: skrip & CSS
 * hanya diunduh saat tur 360° dibuka, jadi tidak membebani halaman lain.
 */

export type PannellumHotSpot = {
  id?: string;
  pitch: number;
  yaw: number;
  type: "scene" | "info";
  text?: string;
  sceneId?: string;
  cssClass?: string;
};

export type PannellumScene = {
  title?: string;
  type: "equirectangular";
  panorama: string;
  haov?: number;
  vaov?: number;
  yaw?: number;
  pitch?: number;
  hotSpots?: PannellumHotSpot[];
};

export type PannellumConfig = {
  default: Record<string, unknown> & { firstScene: string };
  scenes: Record<string, PannellumScene>;
};

export interface PannellumViewer {
  loadScene(sceneId: string, pitch?: number, yaw?: number, hfov?: number): void;
  getScene(): string;
  getYaw(): number;
  getPitch(): number;
  on(event: "scenechange" | "load" | "error", fn: (arg: unknown) => void): void;
  destroy(): void;
}

type PannellumGlobal = { viewer(el: HTMLElement, config: PannellumConfig): PannellumViewer };

let loading: Promise<PannellumGlobal> | undefined;

export function loadPannellum(): Promise<PannellumGlobal> {
  loading ??= Promise.all([
    import("pannellum/build/pannellum.js"),
    import("pannellum/build/pannellum.css"),
  ]).then(() => (window as unknown as { pannellum: PannellumGlobal }).pannellum);
  return loading;
}

/** Teks antarmuka Pannellum dalam Bahasa Indonesia. */
export const PANNELLUM_STRINGS = {
  loadButtonLabel: "Klik untuk<br>memuat panorama",
  loadingLabel: "Memuat…",
  bylineLabel: "",
  noPanoramaError: "Foto panorama tidak tersedia.",
  fileAccessError: "File %s tidak dapat dibuka.",
  malformedURLError: "Alamat panorama tidak valid.",
  iOS8WebGLError: "Perangkat ini tidak mendukung tampilan 360° (WebGL).",
  genericWebGLError: "Browser Anda tidak mendukung tampilan 360° (WebGL).",
  textureSizeError: "Panorama terlalu besar untuk perangkat ini (%s px; maksimal %s px).",
  unknownError: "Terjadi kesalahan saat memuat panorama.",
};
