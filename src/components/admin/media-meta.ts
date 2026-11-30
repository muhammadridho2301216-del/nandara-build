/**
 * Metadata media galeri (FR-W2), dibaca di browser SEBELUM foto dikompres
 * (kompresi ke WebP membuang EXIF & nama file asli).
 */

const pad = (n: number) => String(n).padStart(2, "0");

/** Tanggal lokal YYYY-MM-DD dari timestamp. */
export function localDate(ms: number): string {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

/** "YYYY:MM:DD HH:MM:SS" (format EXIF) → "YYYY-MM-DD", atau "" bila tidak valid. */
function exifToDate(v: string): string {
  const m = /^(\d{4}):(\d{2}):(\d{2})/.exec(v);
  if (!m || m[1] === "0000") return "";
  return `${m[1]}-${m[2]}-${m[3]}`;
}

/**
 * Baca DateTimeOriginal (0x9003) — atau DateTime (0x0132) bila tidak ada — dari JPEG.
 * Parser minimal: hanya APP1/Exif, IFD0 & Exif-IFD, tipe ASCII.
 */
export function readExifDate(buf: ArrayBuffer): string {
  const v = new DataView(buf);
  if (v.byteLength < 4 || v.getUint16(0) !== 0xffd8) return "";
  let off = 2;
  while (off + 4 <= v.byteLength) {
    const marker = v.getUint16(off);
    if ((marker & 0xff00) !== 0xff00 || marker === 0xffda) return ""; // awal data gambar
    const len = v.getUint16(off + 2);
    if (
      marker === 0xffe1 &&
      off + 10 <= v.byteLength &&
      v.getUint32(off + 4) === 0x45786966 // "Exif"
    ) {
      return parseTiff(v, off + 10, Math.min(v.byteLength, off + 2 + len));
    }
    off += 2 + len;
  }
  return "";
}

function parseTiff(v: DataView, tiff: number, limit: number): string {
  if (tiff + 8 > limit) return "";
  const little = v.getUint16(tiff) === 0x4949; // "II"
  const u16 = (o: number) => v.getUint16(o, little);
  const u32 = (o: number) => v.getUint32(o, little);
  const ascii = (o: number, n: number) => {
    let s = "";
    for (let i = 0; i < n && o + i < limit; i++) {
      const c = v.getUint8(o + i);
      if (c === 0) break;
      s += String.fromCharCode(c);
    }
    return s;
  };
  /** Cari tag di satu IFD; kembalikan offset nilai (ASCII) atau nilai LONG untuk pointer. */
  const find = (
    ifd: number,
    tag: number,
  ): { valueOff: number; count: number; long: number } | null => {
    if (ifd + 2 > limit) return null;
    const n = u16(ifd);
    for (let i = 0; i < n; i++) {
      const e = ifd + 2 + i * 12;
      if (e + 12 > limit) return null;
      if (u16(e) !== tag) continue;
      const count = u32(e + 4);
      const raw = u32(e + 8);
      return { valueOff: count > 4 ? tiff + raw : e + 8, count, long: raw };
    }
    return null;
  };
  const ifd0 = tiff + u32(tiff + 4);
  const exifPtr = find(ifd0, 0x8769);
  if (exifPtr) {
    const orig = find(tiff + exifPtr.long, 0x9003);
    if (orig) {
      const d = exifToDate(ascii(orig.valueOff, orig.count));
      if (d) return d;
    }
  }
  const dt = find(ifd0, 0x0132);
  return dt ? exifToDate(ascii(dt.valueOff, dt.count)) : "";
}

/** Tanggal ambil: EXIF untuk JPEG, selain itu tanggal terakhir diubah file. */
export async function readTakenDate(file: File): Promise<string> {
  if (file.type === "image/jpeg") {
    try {
      const d = readExifDate(await file.slice(0, 256 * 1024).arrayBuffer());
      if (d) return d;
    } catch {
      /* jatuh ke tanggal file */
    }
  }
  return file.lastModified ? localDate(file.lastModified) : "";
}
