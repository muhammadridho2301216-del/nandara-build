/** Kompres foto di browser (maks 2000 px, WebP/JPEG) lalu unggah ke /api/admin/upload. */
const MAX_SIDE = 2000;

async function toBlob(canvas: HTMLCanvasElement, type: string, q: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, q));
}

/** Perkecil gambar ke sisi terpanjang `maxSide` lalu encode WebP (JPEG bila tidak didukung). */
async function compressTo(
  file: File,
  maxSide: number,
): Promise<{ blob: Blob; width: number; height: number }> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  const size = { width: canvas.width, height: canvas.height };
  // Safari lama tidak bisa encode WebP → jatuh ke JPEG.
  const webp = await toBlob(canvas, "image/webp", 0.82);
  if (webp && webp.type === "image/webp") return { blob: webp, ...size };
  const jpeg = await toBlob(canvas, "image/jpeg", 0.85);
  if (!jpeg) throw new Error("Gagal memproses gambar");
  return { blob: jpeg, ...size };
}

export async function compressImage(file: File): Promise<Blob> {
  return (await compressTo(file, MAX_SIDE)).blob;
}

async function send(blob: Blob, name: string, scope: "public" | "private" | "proyek") {
  const fd = new FormData();
  fd.append("file", blob, name);
  fd.append("scope", scope);
  const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
  const json = (await res.json().catch(() => ({}))) as {
    id?: string;
    mime?: string;
    error?: string;
  };
  if (!res.ok || !json.id) throw new Error(json.error ?? "Upload gagal");
  return { id: json.id, mime: json.mime ?? blob.type };
}

/** Foto: dikompres dulu. scope "private" untuk foto progres klien. */
export async function uploadImage(
  file: File,
  scope: "public" | "private" = "public",
): Promise<string> {
  const blob = await compressImage(file);
  return (await send(blob, blob.type === "image/webp" ? "foto.webp" : "foto.jpg", scope)).id;
}

/** Dokumen klien (PDF dikirim apa adanya; gambar dikompres). Selalu privat. */
export async function uploadDocument(file: File): Promise<{ id: string; mime: string }> {
  if (file.type === "application/pdf") return send(file, file.name, "private");
  const blob = await compressImage(file);
  return send(blob, "dokumen.webp", "private");
}

const MAX_VIDEO = 50 * 1024 * 1024;
const VIDEO_TYPES = new Set(["video/mp4", "video/quicktime", "video/webm"]);

/** Video portofolio publik (§16.2): hanya MP4/WebM, dikirim apa adanya (maks 50 MB). */
const PROJECT_VIDEO_TYPES = new Set(["video/mp4", "video/webm"]);

export async function uploadProjectVideo(file: File): Promise<string> {
  if (!PROJECT_VIDEO_TYPES.has(file.type)) throw new Error("Format video harus MP4 atau WebM");
  if (file.size > MAX_VIDEO) throw new Error("Video lebih dari 50 MB");
  return (await send(file, file.name, "proyek")).id;
}

/**
 * Media galeri proyek (FR-W2): foto dikompres, video dikirim apa adanya (maks 50 MB).
 * Nama file asli & tanggal ambil dibaca SEBELUM kompresi. Selalu privat.
 */
export async function uploadGalleryFile(
  file: File,
): Promise<{ id: string; nama: string; tanggal: string; jenis: "foto" | "video" }> {
  const { readTakenDate } = await import("./media-meta");
  const nama = file.name.slice(0, 200);
  const tanggal = await readTakenDate(file);
  if (VIDEO_TYPES.has(file.type)) {
    if (file.size > MAX_VIDEO) throw new Error(`Video "${nama}" lebih dari 50 MB`);
    const { id } = await send(file, file.name, "private");
    return { id, nama, tanggal, jenis: "video" };
  }
  if (file.type.startsWith("video/")) throw new Error("Format video harus MP4, MOV, atau WebM");
  const id = await uploadImage(file, "private");
  return { id, nama, tanggal, jenis: "foto" };
}

/**
 * Panorama 360° (FR-W3): lebar maks 4096 px — batas tekstur WebGL yang aman di HP —
 * dikompres lalu diunggah privat. Mengembalikan ukuran untuk menghitung sudut pandang.
 */
export async function uploadPanorama(
  file: File,
): Promise<{ id: string; nama: string; tanggal: string; lebar: number; tinggi: number }> {
  if (!file.type.startsWith("image/")) throw new Error("Panorama harus berupa foto JPG/PNG/WebP");
  const { readTakenDate } = await import("./media-meta");
  const tanggal = await readTakenDate(file);
  const { blob, width, height } = await compressTo(file, 4096);
  const { id } = await send(
    blob,
    blob.type === "image/webp" ? "panorama.webp" : "panorama.jpg",
    "private",
  );
  return { id, nama: file.name.slice(0, 200), tanggal, lebar: width, tinggi: height };
}
