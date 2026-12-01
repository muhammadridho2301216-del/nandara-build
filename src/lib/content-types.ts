/**
 * Tipe & skema konten yang dikelola dari /admin: proyek portofolio & testimoni.
 * Aman dipakai di client maupun server.
 */
import { z } from "zod";

export const PROJECT_TYPES = [
  "Bangun rumah baru",
  "Renovasi rumah",
  "Renovasi dapur",
  "Renovasi kamar mandi",
  "Renovasi fasad",
  "Tambah lantai",
  "Interior",
  "Kanopi",
  "Kolam renang",
  "Desain arsitektur",
] as const;

export type ImageRole = "sebelum" | "sesudah" | "galeri";
export type MediaKind = "image" | "video";
/** Item media proyek. `kind` absen pada data lama = gambar. Video hanya role "galeri" (§16.2). */
export type ProjectImage = {
  id: string;
  role: ImageRole;
  alt: string;
  kind?: MediaKind | undefined;
};

export type Project = {
  id: string;
  slug: string;
  title: string;
  kota: string;
  jenis: string;
  luas: string;
  durasi: string;
  tahun: string;
  ringkasan: string;
  deskripsi: string;
  images: ProjectImage[];
  published: boolean;
  urutan: number;
  createdAt: string;
};

export type Testimonial = {
  id: string;
  nama: string;
  kota: string;
  proyek: string;
  kutipan: string;
  published: boolean;
  urutan: number;
  createdAt: string;
};

export function slugify(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

const imageSchema = z.object({
  id: z.string().regex(/^[A-Za-z0-9._-]{1,64}$/),
  role: z.enum(["sebelum", "sesudah", "galeri"]),
  alt: z.string().max(200),
  kind: z.enum(["image", "video"]).optional(),
});

export const projectInputSchema = z
  .object({
    id: z.string().max(64).optional(),
    title: z.string().trim().min(3, "Judul minimal 3 karakter").max(200),
    slug: z
      .string()
      .trim()
      .max(80)
      .regex(/^[a-z0-9-]*$/, "Slug hanya huruf kecil, angka, dan tanda hubung")
      .optional(),
    kota: z.string().trim().max(100),
    jenis: z.enum(PROJECT_TYPES),
    luas: z.string().trim().max(20),
    durasi: z.string().trim().max(40),
    tahun: z.string().trim().max(10),
    ringkasan: z.string().trim().max(500),
    deskripsi: z.string().trim().max(5000),
    images: z.array(imageSchema).max(30),
    published: z.boolean(),
    urutan: z.number().int().min(0).max(9999),
  })
  .superRefine((data, ctx) => {
    // Video hanya boleh di galeri — sebelum/sesudah selalu gambar (§16.2).
    data.images.forEach((img, i) => {
      if (img.kind === "video" && img.role !== "galeri") {
        ctx.addIssue({
          code: "custom",
          path: ["images", i, "role"],
          message: "Video hanya boleh di galeri",
        });
      }
    });
  });
export type ProjectInput = z.input<typeof projectInputSchema>;

export const testimonialInputSchema = z.object({
  id: z.string().max(64).optional(),
  nama: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  kota: z.string().trim().max(100),
  proyek: z.string().trim().max(120),
  kutipan: z.string().trim().min(10, "Kutipan minimal 10 karakter").max(1000),
  published: z.boolean(),
  urutan: z.number().int().min(0).max(9999),
});
export type TestimonialInput = z.input<typeof testimonialInputSchema>;

/** URL gambar yang disajikan oleh route /media/$id (w = lebar maks opsional). */
export function mediaUrl(id: string, w?: number): string {
  return `/media/${encodeURIComponent(id)}${w ? `?w=${w}` : ""}`;
}

export function coverImage(p: Project): ProjectImage | undefined {
  return (
    p.images.find((i) => i.role === "sesudah") ??
    p.images.find((i) => i.role === "galeri") ??
    p.images[0]
  );
}

/* ───────────── Artikel / panduan ───────────── */

export const ARTICLE_CATEGORIES = [
  "Panduan biaya",
  "Tips renovasi",
  "Perizinan",
  "Cerita proyek",
] as const;

export type Article = {
  id: string;
  slug: string;
  title: string;
  kategori: string;
  ringkasan: string;
  /** Teks format sederhana: "## Judul", "- daftar", "**tebal**", paragraf dipisah baris kosong. */
  isi: string;
  cover: string;
  tanggal: string;
  published: boolean;
  urutan: number;
  createdAt: string;
};

export const articleInputSchema = z.object({
  id: z.string().max(64).optional(),
  title: z.string().trim().min(5, "Judul minimal 5 karakter").max(160),
  slug: z
    .string()
    .trim()
    .max(80)
    .regex(/^[a-z0-9-]*$/, "Slug hanya huruf kecil, angka, dan tanda hubung")
    .optional(),
  kategori: z.enum(ARTICLE_CATEGORIES),
  ringkasan: z.string().trim().min(20, "Ringkasan minimal 20 karakter").max(300),
  isi: z.string().trim().min(50, "Isi artikel minimal 50 karakter").max(30_000),
  cover: z.string().regex(/^[A-Za-z0-9._-]{0,64}$/),
  tanggal: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Isi tanggal terbit"),
  published: z.boolean(),
  urutan: z.number().int().min(0).max(9999),
});
export type ArticleInput = z.input<typeof articleInputSchema>;

/** Perkiraan waktu baca (menit), 200 kata/menit. */
export function readingMinutes(text: string): number {
  return Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 200));
}
