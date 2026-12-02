# design.md — Sistem Desain Nandara Build

> Dokumen ini adalah **acuan wajib** untuk semua pekerjaan UI Nandara Build.
> Kalau ada keputusan desain yang tidak tercantum di sini, tambahkan dulu ke dokumen ini, baru diterapkan di kode.

_Versi 1.1 · 9 November 2026 — palet "Material Tropis"_

---

## 0. Dari Mana Acuan Ini Diambil?

Acuan desain **tidak** diambil dari selera atau tren semata. Ada tiga sumber, dengan urutan prioritas:

### 0.1 Identitas Nandara sendiri (prioritas tertinggi)

| Sumber                                                                                                    | Yang diambil                                                                                                                              |
| --------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| **Logo** (atap + garis gedung, huruf serif kapital "NANDARA", "BUILD" berjarak lebar, warna emas metalik) | Warna emas `#C9A35A` (diambil dari piksel logo: `#BEA065`–`#EAD8A0`), karakter **klasik-kokoh**, garis vertikal gedung → motif garis/grid |
| **Tagline** "We Design. We Build. You Enjoy."                                                             | Struktur 3 tahap → alur visual Desain → Bangun → Nikmati                                                                                  |
| **Janji bisnis**: RAB 100% transparan, SPK resmi, tepat waktu, gratis survei                              | Desain harus **memperlihatkan bukti**: tabel RAB, dokumen SPK, jadwal, angka                                                              |
| **Pasar**: rumah tinggal di Jawa Timur, calon klien membuka web dari **HP** lalu chat **WhatsApp**        | Mobile-first, WhatsApp sebagai CTA utama, ringan untuk 4G                                                                                 |
| **roadmap.md** awal (navy `#1E293B`, gold `#D4AF37`, Plus Jakarta Sans + serif italic)                    | Emas & Plus Jakarta Sans dipertahankan; navy diganti arang/beton di v1.1 atas permintaan pemilik                                          |

### 0.2 Riset kompetitor & pola web kontraktor

| Referensi                                                                                                                                                                                                                                                                                           | Pelajaran yang dipakai                                                                                                                                                                                                                                                                                               |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [Mitrarenov](https://www.mitrarenov.com/) (kontraktor nasional)                                                                                                                                                                                                                                     | Pola yang terbukti di pasar Indonesia: angka statistik proyek, alur 6 langkah (order → survei → RAB → bangun → pantau → garansi), testimoni + rating Google, area layanan, galeri progres. **Kelemahannya**: terlalu banyak banner & section (±20) → Nandara harus lebih **ringkas dan tenang** agar terasa premium. |
| [Mitrabangun.id buka cabang Surabaya (JPNN)](https://www.jpnn.com/news/mitrabangunid-kini-buka-cabang-di-surabaya)                                                                                                                                                                                  | Kompetitor langsung sudah masuk Jawa Timur → pembeda Nandara: **transparansi yang bisa dilihat**, bukan sekadar diklaim.                                                                                                                                                                                             |
| [Freshy Sites — 50 Best Contractor Websites 2026](https://freshysites.com/web-design-development/top-contractor-websites/)                                                                                                                                                                          | Dalam beberapa detik pengunjung harus tahu: _apa yang dikerjakan, apakah melayani daerah saya, apakah bisa dipercaya_.                                                                                                                                                                                               |
| [CyberOptik — Remodeling Website Design](https://www.cyberoptik.net/blog/remodelling-company-website-design/), [ProWeb365](https://proweb365.com/remodeling-marketing/website-design/)                                                                                                              | Portofolio **before–after** per jenis pekerjaan + deskripsi singkat; slider before/after untuk proyek unggulan; halaman biaya & durasi.                                                                                                                                                                              |
| [Calconic — Renovation Cost Calculator](https://www.calconic.com/calculator-widgets/home-renovation-cost-calculator)                                                                                                                                                                                | Kalkulator biaya membuat pengunjung bertahan; harus memberi **rentang**, bukan angka pasti, dan berujung ke konsultasi.                                                                                                                                                                                              |
| [Archify — Cara menghitung RAB](https://www.archify.com/id/archifynow/sebelum-membuat-rumah-impian-yuk-perhatikan-cara-menghitung-rab-bangunan), [Mega Syariah — Estimasi biaya bangun rumah 2026](https://www.megasyariah.co.id/id/artikel/edukasi-tips/simpanan/estimasi-biaya-bangun-rumah-2026) | Metode luas × harga/m² yang sudah dipahami orang awam → dasar UI kalkulator.                                                                                                                                                                                                                                         |
| [PXL Peak — Contractor Website UX Checklist](https://pxlpeak.com/blog/web-design/best-contractor-website-designs-2026)                                                                                                                                                                              | Konten harga/tanggal yang basi merusak kepercayaan → semua angka harus punya label "diperbarui [bulan tahun]".                                                                                                                                                                                                       |

### 0.3 Bahasa visual arsitektur (Indonesia & editorial)

| Referensi                                                                                                                                                                                  | Pelajaran yang dipakai                                                                                                                                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| [Andra Matin — Tropicality (Wallpaper*)](https://wallpaper.com/architecture/andra-matin-new-book-tropicality), [Dezeen — Indonesian houses](https://www.dezeen.com/tag/indonesian-houses/) | Palet material jujur: **beton, kayu, bata, kapur**; tropis modern (atap lebar, teritis, bayangan). → **Sumber langsung palet v1.1** (arang, beton, kapur, pasir, batu, bata), foto dengan cahaya alami & bayangan nyata. |
| [Docomomo — Tropical Architecture in Indonesian Modernism](https://docomomojournal.com/index.php/journal/article/view/33)                                                                  | Identitas arsitektur lokal, bukan villa Eropa/pantai → foto harus rumah yang relevan dengan Jawa Timur.                                                                                                                  |
| [TheeDigital — Web Design Trends 2026](https://www.theedigital.com/?p=34345), [PaperStreet — 2026 trends](https://www.paperstreet.com/blog/2026-law-firm-website-design-trends/)           | Tipografi editorial (judul besar + keterangan kecil), grid tegas, margin lega, hierarki jelas. Animasi teks **secukupnya** demi aksesibilitas.                                                                           |
| Gambar kerja arsitek (denah, potongan, notasi ukuran)                                                                                                                                      | Motif **"blueprint"**: garis grid tipis, nomor bagian `01 / 02`, label teknis kecil, garis ukur. Menjadi ciri khas Nandara: _"arsitektural, tapi mudah dipahami"_.                                                       |

---

## 1. Konsep Besar: **"Dari Gambar Kerja ke Kunci Rumah"**

Seluruh web dibaca seperti **satu set dokumen proyek** yang rapi: gambar kerja → RAB → SPK → jadwal → serah terima.
Pengunjung harus merasa: _"Kontraktor ini teliti, dan semuanya bisa saya periksa."_

### Prinsip Desain (urut prioritas)

1. **Bukti, bukan klaim.** Setiap klaim ("RAB transparan", "tepat waktu") wajib didampingi bukti visual: contoh tabel RAB, cuplikan SPK, foto progres, jadwal, testimoni nyata.
2. **Angka yang bisa diperiksa.** Angka tampil dengan angka tabular, satuan jelas (m², hari, Rp), dan tanggal pembaruan.
3. **Arsitektural, tapi mudah.** Gunakan bahasa visual gambar kerja (grid, garis ukur, label), tetapi teks tetap bahasa sehari-hari, tanpa istilah teknis yang tidak dijelaskan.
4. **WhatsApp-first, mobile-first.** Desain dimulai dari layar 360–390 px. CTA WhatsApp selalu dalam jangkauan jempol.
5. **Tenang & premium, bukan ramai.** Sedikit warna, banyak ruang kosong, satu pesan per section. Lawan dari web kontraktor yang penuh banner.
6. **Ringan.** Target halaman utama < 1 MB total, LCP < 2,5 detik di 4G.

### Kepribadian brand

| Kami adalah…                 | Kami bukan…                     |
| ---------------------------- | ------------------------------- |
| Teliti, jujur, rapi          | Kaku, birokratis                |
| Hangat, membumi (Jawa Timur) | Mewah berlebihan, sok eksklusif |
| Percaya diri dengan bukti    | Penuh janji tanpa data          |
| Arsitektural                 | Template "tukang borongan"      |

---

## 2. Warna — Palet "Material Tropis"

_Versi 1.1 (November 2026): navy diganti **arang/beton**. Palet sekarang diambil langsung dari material arsitektur tropis Indonesia (beton ekspos, kapur, bata) yang dipadukan dengan **emas logo** sebagai aksen. Hasilnya lebih hangat, membumi, dan lebih khas dibanding kombinasi navy–emas yang umum dipakai kontraktor._

### 2.1 Token

| Token       | Hex       | Material            | Peran                                                                |
| ----------- | --------- | ------------------- | -------------------------------------------------------------------- |
| `arang`     | `#1C1A17` | Arang / beton gelap | Teks utama, latar section gelap (hero, proses, footer)               |
| `beton`     | `#3D3A35` | Beton ekspos        | Teks sekunder, isi tabel                                             |
| `abu`       | `#5F584E` | Semen               | Keterangan, label, metadata                                          |
| `kapur`     | `#F6F2EA` | Dinding kapur       | Latar halaman utama                                                  |
| `pasir`     | `#ECE4D6` | Pasir / plester     | Latar section selang-seling                                          |
| `batu`      | `#D9CFBE` | Batu alam           | Garis, border, garis grid                                            |
| `emas`      | `#C9A35A` | Emas logo           | Tombol utama, aksen, teks **di latar arang**                         |
| `emas-muda` | `#E8D6A6` | Emas logo (terang)  | Hover tombol, label di latar gelap                                   |
| `emas-ink`  | `#7A5B26` | Kuningan tua        | Emas untuk **teks/ikon di latar terang**                             |
| `bata`      | `#A9472B` | Bata merah          | Aksen kedua, **hemat**: stempel SPK, badge "contoh", penanda penting |
| `success`   | `#2F7D4F` | —                   | Centang / status selesai                                             |
| `danger`    | `#B3261E` | —                   | Error form                                                           |
| `whatsapp`  | `#25D366` | —                   | Hanya ikon WhatsApp                                                  |

### 2.2 Aturan kontras (sudah diuji, WCAG 2.2)

| Kombinasi                               | Rasio               | Boleh untuk                                    |
| --------------------------------------- | ------------------- | ---------------------------------------------- |
| `arang` di `kapur`                      | 15,6 : 1            | Semua teks                                     |
| `beton` di `kapur`                      | 10,1 : 1            | Semua teks                                     |
| `abu` di `kapur` / `pasir`              | 6,3 / 5,6 : 1       | Keterangan kecil                               |
| `emas-ink` di `kapur` / `pasir` / putih | 5,6 / 5,0 / 6,3 : 1 | Teks, ikon, link                               |
| `emas` di `arang`                       | 7,3 : 1             | Teks & ikon di section gelap                   |
| `arang` di `emas`                       | 7,3 : 1             | Label tombol utama                             |
| `bata` di `kapur`                       | 5,2 : 1             | Teks badge kecil                               |
| ❌ `emas` di `kapur`/putih              | ± 2,2 : 1           | **Dilarang** untuk teks. Hanya garis dekoratif |

### 2.3 Proporsi

- **65%** netral terang (`kapur`, `pasir`, putih)
- **25%** gelap (`arang`, `beton`)
- **8%** emas, hanya untuk hal penting: CTA, angka kunci, garis aksen
- **2%** bata, hanya untuk penanda kecil
- Satu layar HP **maksimal satu tombol emas**.

---

## 3. Tipografi

| Peran                   | Font                                            | Alasan                                                                                                                                                          |
| ----------------------- | ----------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Sans (utama)**        | **Plus Jakarta Sans** (400, 500, 600, 700, 800) | Dibuat oleh studio Indonesia (Tokotype) untuk identitas kota Jakarta. Lokal, modern, sangat terbaca. Dipertahankan dari versi sebelumnya.                       |
| **Serif (aksen judul)** | **Instrument Serif** (regular & italic)         | Menggemakan huruf serif kapital di logo. Lebih tebal & tajam dari Cormorant sehingga tetap terbaca di HP. Dipakai **hanya** untuk 1–3 kata penekanan per judul. |
| **Mono (label teknis)** | **JetBrains Mono** (500), huruf kapital         | Untuk label gaya gambar kerja: `01 — LAYANAN`, `LUAS 120 M²`, `DURASI 98 HARI`.                                                                                 |

Semua font di-**self-host** (subset Latin, `font-display: swap`). Tidak memakai Google Fonts CDN.

### 3.1 Skala (mobile → desktop, pakai `clamp()`)

| Token     | Ukuran                                        | Line-height | Pemakaian                               |
| --------- | --------------------------------------------- | ----------- | --------------------------------------- |
| `display` | 40 → 72 px                                    | 1.02        | Judul hero (1× per halaman)             |
| `h1`      | 32 → 52 px                                    | 1.08        | Judul halaman dalam                     |
| `h2`      | 28 → 40 px                                    | 1.12        | Judul section                           |
| `h3`      | 20 → 24 px                                    | 1.25        | Judul kartu                             |
| `body-lg` | 17 → 19 px                                    | 1.6         | Paragraf pembuka                        |
| `body`    | 16 px                                         | 1.65        | Paragraf umum (**minimum 16 px** di HP) |
| `small`   | 14 px                                         | 1.5         | Keterangan                              |
| `label`   | 12 px mono, `letter-spacing: 0.12em`, kapital | 1.3         | Label teknis, eyebrow                   |

### 3.2 Aturan

- Angka harga, luas, durasi: `font-variant-numeric: tabular-nums`.
- Format angka Indonesia: `Rp 4.500.000`, `120 m²`, `98 hari`. Tidak memakai "4.5jt" di UI formal.
- Maksimal lebar paragraf **65 karakter**.
- Italic serif hanya di judul, bukan di paragraf.
- Judul pakai `text-wrap: balance`.

---

## 4. Layout & Grid

- **Grid 12 kolom** di desktop (≥ 1024 px), **6 kolom** tablet, **4 kolom** HP.
- Lebar konten maksimum **1200 px**. Gutter 24 px (desktop) / **16 px** (HP).
- Skala spasi (kelipatan 4): `4, 8, 12, 16, 24, 32, 48, 64, 96, 128`.
- Jarak antar section: **96–128 px** desktop, **64–80 px** HP.
- Breakpoint: `sm 640` · `md 768` · `lg 1024` · `xl 1280`.

### 4.1 Motif "Blueprint" (ciri khas)

- **Garis grid tipis** `1px` emas/arang transparan di latar hero dan section tertentu (opacity rendah), seperti kertas gambar kerja.
- **Penomoran section**: label mono `01 — LAYANAN`, `02 — PROSES`, … di atas setiap judul section.
- **Garis ukur**: garis horizontal dengan ujung bertanda `|——|` dan label angka (mis. `98 HARI`), dipakai di kartu proyek dan timeline.
- **Sudut tegas**: radius kecil (lihat 5.1). Lebih arsitektural dibanding kartu yang sangat membulat.
- Motif dipakai **hemat**: maksimal 1 elemen blueprint per layar agar tidak jadi gimmick.

---

## 5. Komponen

### 5.1 Token bentuk & bayangan

| Token           | Nilai                                                                  |
| --------------- | ---------------------------------------------------------------------- |
| `--radius-sm`   | 4 px (input, badge)                                                    |
| `--radius-md`   | 8 px (tombol, kartu)                                                   |
| `--radius-lg`   | 16 px (gambar besar, callout)                                          |
| `--shadow-card` | `0 1px 2px rgb(28 26 23 / .06), 0 10px 28px -14px rgb(28 26 23 / .22)` |
| Border default  | `1px solid var(--color-batu)`                                          |

> Catatan: versi lama memakai radius 24–32 px (sangat membulat). Versi baru memakai sudut lebih tegas agar terasa **arsitektural**.

### 5.2 Tombol

| Varian            | Tampilan                                                      | Pemakaian                             |
| ----------------- | ------------------------------------------------------------- | ------------------------------------- |
| **Primary**       | Latar `emas`, teks `arang` 600, tinggi **48 px**, radius `md` | CTA utama: "Konsultasi via WhatsApp"  |
| **Secondary**     | Garis `arang` 1.5 px, teks `arang`                            | "Lihat Portofolio", "Hitung Estimasi" |
| **Ghost (gelap)** | Garis `emas/50`, teks `kapur`                                 | CTA sekunder di section arang         |
| **Text link**     | Teks `emas-ink`, garis bawah saat hover, ikon panah →         | Tautan dalam paragraf                 |

- Area sentuh minimum **48 × 48 px**.
- Fokus keyboard: `outline 2px var(--emas-ink)`, offset 2 px. **Tidak boleh dihilangkan.**
- Label tombol berupa kata kerja + hasil: "Minta Survei Gratis", bukan "Klik di sini".

### 5.3 WhatsApp

- **Floating button** di kanan bawah (HP & desktop), ukuran 56 px, latar `arang`, ikon WhatsApp `#25D366` + label "Chat" di desktop.
- Muncul setelah pengunjung scroll melewati hero, dan tidak menutupi tombol lain.
- Setiap tombol WA memakai **pesan template** sesuai konteks, contoh:
  `Halo Nandara Build, saya tertarik [Renovasi Rumah]. Lokasi saya di [kota].`
- Setiap tombol WA mengirim event analytics `click_whatsapp` dengan parameter `lokasi_tombol`.

### 5.4 Kartu

- **Kartu Layanan**: foto 4:3 → label mono (`LAYANAN 01`) → judul h3 → 1 kalimat → "Mulai dari Rp …/m²" → text link.
- **Kartu Proyek**: foto 4:3 (before/after toggle) → label mono `SIDOARJO · 120 M² · 98 HARI` → judul → jenis pekerjaan (badge).
- **Kartu Testimoni**: kutipan (maks. 3 kalimat) → nama, kota, jenis proyek → bintang (jika dari Google) → foto klien/proyek.

### 5.5 Komponen khas Nandara

| Komponen                     | Fungsi                                                                                                                                                                                                                                                     |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Before/After Slider**      | Geser untuk membandingkan sebelum–sesudah. Bisa dipakai dengan keyboard (panah kiri/kanan) dan punya label "Sebelum" / "Sesudah".                                                                                                                          |
| **Contoh RAB (RAB Preview)** | Tabel mini 5–7 baris: Uraian · Volume · Satuan · Harga Satuan · Jumlah, dengan total di bawah. Tombol "Lihat contoh RAB lengkap (PDF)". Ini **bukti utama** klaim transparansi.                                                                            |
| **Dokumen SPK**              | Kartu bergaya kertas dokumen (cuplikan pasal, cap/tanda tangan di-blur) + daftar poin yang dijamin SPK.                                                                                                                                                    |
| **Timeline Proses**          | 6 langkah bernomor dengan garis ukur penghubung. Vertikal di HP, horizontal di desktop. Setiap langkah: nama, durasi tipikal, dokumen yang diterima klien.                                                                                                 |
| **Kalkulator Estimasi**      | Pilih jenis pekerjaan → luas (slider + input) → kualitas (Standar / Menengah / Premium) → hasil **rentang** Rp + label "Estimasi kasar, diperbarui [bulan tahun]" → CTA "Dapatkan RAB detail gratis via WhatsApp" (hasil estimasi ikut terkirim di pesan). |
| **Statistik**                | 3–4 angka besar (tabular) + label mono: `PROYEK SELESAI`, `KOTA DILAYANI`, `TAHUN PENGALAMAN`, `RATING GOOGLE`. **Hanya angka nyata.**                                                                                                                     |
| **Badge Area Layanan**       | Daftar kota dalam chip + peta sederhana Jawa Timur (SVG) dengan titik kota.                                                                                                                                                                                |

### 5.6 Form

- Label selalu tampil di atas input (bukan placeholder saja).
- Tinggi input 48 px, `radius-sm`, border `batu`, fokus `emas-ink`.
- Field minimum: **Nama, No. WhatsApp, Kota, Jenis pekerjaan**. Field lain opsional.
- Pesan error spesifik dalam bahasa Indonesia: "Nomor WhatsApp minimal 10 digit".
- Setelah kirim: halaman/status terima kasih + "Tim kami membalas maks. 1 jam pada jam kerja".

### 5.7 Navigasi

- Header tinggi 64 px, latar `kapur/90` + blur, logo kiri, menu tengah/kanan, **satu** tombol primary.
- Di HP: logo + teks "NANDARA BUILD" tetap tampil, tombol menu 48 px, menu layar penuh (`arang` + grid blueprint) dengan tautan besar, nomor WA, dan tombol tutup. Wajib ada `aria-expanded` dan bisa ditutup dengan `Esc`.
- Footer `arang`: logo, ringkasan, navigasi, area layanan, kontak, legalitas (NIB), sosial media, `© {tahun berjalan}`.

---

## 6. Fotografi & Ilustrasi

### 6.1 Aturan foto

1. **Foto proyek asli Nandara** selalu didahulukan dibanding stok/AI.
2. Rumah dan konteks harus **relevan dengan Jawa Timur**: rumah tapak 1–2 lantai, perumahan, ruko. **Bukan** villa tepi pantai atau rumah Eropa.
3. Cahaya alami, bayangan nyata, lurus (tidak miring), garis vertikal tegak.
4. Setiap proyek idealnya punya 3 foto: **sebelum, proses, sesudah**.
5. Foto proses (tukang bekerja rapi, APD, lokasi bersih) dipakai untuk mendukung klaim "rapi & profesional".
6. Tone warna: hangat-netral, sedikit desaturasi, tanpa filter berlebihan.

### 6.2 Teknis

- Format **AVIF + WebP** dengan fallback JPG, `srcset` 480/768/1200/1920.
- Rasio: hero 16:9 (desktop) / 4:5 (HP), kartu 4:3, potret testimoni 1:1.
- Hero: `fetchpriority="high"` + preload. Gambar lain: `loading="lazy"`.
- Semua foto punya `alt` deskriptif: "Fasad rumah dua lantai setelah renovasi di Sidoarjo".

### 6.3 Ikon

- **Lucide** dengan stroke 1.5 px, ukuran 20/24 px, warna `emas-ink` (terang) atau `emas` (gelap).
- Tidak memakai emoji di UI.

---

## 7. Gerak (Motion)

- Durasi: 150 ms (hover), 250 ms (UI), 600 ms (reveal section).
- Easing: `cubic-bezier(0.22, 1, 0.36, 1)`.
- Reveal saat scroll: fade + naik 12 px, **sekali saja**, tidak berulang.
- Garis blueprint boleh "tergambar" (stroke animasi) sekali di hero.
- **Wajib** menghormati `prefers-reduced-motion: reduce`: semua animasi dimatikan.
- Tidak ada carousel otomatis, parallax berat, atau video autoplay dengan suara.

---

## 8. Suara & Gaya Bahasa

- Bahasa Indonesia baku-santai, menyapa dengan **"Anda"**.
- Kalimat pendek. Satu ide per kalimat.
- Hindari jargon tanpa penjelasan. Contoh: "RAB (Rencana Anggaran Biaya)" saat pertama kali muncul.
- Bahasa Inggris hanya untuk tagline "We Design. We Build. You Enjoy."
- Klaim harus spesifik dan jujur. ❌ "Termurah se-Jawa Timur" → ✅ "Harga dikunci di SPK, tidak berubah selama pekerjaan sesuai gambar."
- Promo/syarat ditulis jelas, tanpa tanda bintang tersembunyi: "Gratis desain untuk klien yang melanjutkan pembangunan bersama kami."

---

## 9. Aksesibilitas (wajib)

- Target **WCAG 2.2 AA**.
- Struktur heading berurutan (satu `h1` per halaman).
- Skip link "Langsung ke konten".
- Semua elemen interaktif bisa dipakai dengan keyboard dan punya fokus terlihat.
- `lang="id"` di `<html>`.
- Teks minimum 16 px untuk paragraf di HP.
- Slider & kalkulator punya label yang dibaca screen reader (`aria-valuetext="120 meter persegi"`).

---

## 10. Larangan (Anti-pattern)

- ❌ Teks `emas` di latar putih/kapur (pakai `emas-ink`).
- ❌ Lebih dari satu tombol emas dalam satu layar HP.
- ❌ Foto stok/AI yang tidak relevan (villa pantai, rumah luar negeri).
- ❌ Angka statistik atau testimoni karangan.
- ❌ Pop-up yang muncul sebelum pengunjung sempat membaca.
- ❌ Carousel otomatis.
- ❌ Radius sangat besar (> 16 px) di kartu. Sudut tegas lebih arsitektural.
- ❌ Lebih dari 3 jenis font.
- ❌ Komponen shadcn/ui dengan style default tanpa disesuaikan ke token di atas.

---

## 11. Implementasi Token (Tailwind v4)

Token di atas ditulis di `src/styles.css` sebagai berikut (ringkas):

```css
@theme {
  --font-sans:
    "Plus Jakarta Sans Variable", "Plus Jakarta Sans", ui-sans-serif, system-ui, sans-serif;
  --font-serif: "Instrument Serif", ui-serif, Georgia, serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;

  --color-arang: #1c1a17;
  --color-beton: #3d3a35;
  --color-abu: #5f584e;
  --color-kapur: #f6f2ea;
  --color-pasir: #ece4d6;
  --color-batu: #d9cfbe;
  --color-emas: #c9a35a;
  --color-emas-muda: #e8d6a6;
  --color-emas-ink: #7a5b26;
  --color-bata: #a9472b;

  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 16px;
}
```

Variabel semantik shadcn (`--primary`, `--background`, dll.) dipetakan ke token ini: `--background: kapur`, `--foreground: arang`, `--primary: arang`, `--accent: emas`, `--ring: emas-ink`.

Utility tambahan: `bg-blueprint` (grid tipis di latar gelap), `bg-blueprint-light` (grid di latar terang), `label-mono`, `tabular`.

---

## 13. Gaya v2: "Block × HDR" (dipilih pemilik, 9 Nov 2026)

Pemilik memilih campuran dua referensi: **[Block Renovation](https://www.blockrenovation.com/)** (kerangka & tipografi) dan **[HDR Remodeling](https://hdrremodeling.com/)** (kehangatan & foto). Bagian ini **menggantikan** aturan yang bertentangan di atas (serif-italic, label mono "01 —", grid blueprint).

### Diambil dari Block

- **Bingkai halaman**: garis tipis vertikal di tepi konten (`main` max 1360 px, `border-x border-garis`) + garis horizontal pemisah section (`border-t border-garis`).
- **Hero**: foto penuh, judul HURUF KAPITAL berbobot normal (bukan bold), tracking rapat; subjudul **font mono**; satu tombol.
- **Judul section**: berbobot normal (400), huruf biasa, rata kiri.
- **Cara kerja**: 4 kolom bersekat garis, judul → teks → tautan bergaris bawah → foto kecil membulat di bawah.
- **Panel bukti**: panel putih membulat berisi kotak pasir dengan angka besar berwarna aksen. Angka hanya fakta kebijakan yang benar (Rp 0 survei, 100% item tertulis), bukan statistik karangan.
- **Tabel "Dengan vs Tanpa"**, **panel krem "Perlindungan"** (teks kiri, daftar bergaris kanan), **FAQ** (judul kiri, daftar dengan ikon + di kanan), **ajakan penutup** tengah dengan 3 centang.

### Diambil dari HDR

- **Header**: logo di tengah, menu kecil kapital berjarak lebar terbagi kiri–kanan.
- **Judul tengah kapital** berwarna aksen dengan garis pendek di bawahnya (`CenteredTitle`).
- **Foto layanan** bersudut melengkung diagonal (`rounded-tr` + `rounded-bl` 2.5rem) dengan label bergaris putih di tengah.
- **Banner foto penuh** "Siap mulai membangun?" dengan dua tombol.
- **Footer gelap** (`#2b2a27`).

### Token tambahan

- `--color-garis: #e4d3a8` — garis bingkai & pemisah.
- Font: Plus Jakarta Sans (400/500 untuk judul) + JetBrains Mono (subjudul, breadcrumb, angka kecil). Instrument Serif dihapus.
- Radius: tombol 8 px, panel 12 px, foto kecil 8 px.
- Aksen tetap **emas logo**. Bisa diganti ke oranye (Block) atau hijau (HDR) cukup lewat token di `src/styles.css`.

---

## 14. Fondasi Desain v2.1: "Kontraktor Gagah" (sinkronisasi PRD Bagian 12)

Pembaruan fondasi token dan komponen presentasi dasar agar tampilan seluruh situs tegas, arsitektural, dan selaras persis dengan PRD Bagian 12 tanpa mengubah logika data maupun konten faktual.

### 14.1 Sinkronisasi Palet PRD Bagian 12

- `arang`: `#1C1A17` · `kapur`: `#F6F2EA` · `pasir`: `#EFE7D8` · `garis`: `#E4D3A8` · `emas`: `#C9A35A` · `emas-ink`: `#7A5B26` · `bata`: `#A4472E`.
- Font tetap self-hosted: **Plus Jakarta Sans Variable** (judul & body) + **JetBrains Mono** (500 & 700 untuk label teknis dan angka raksasa).

### 14.2 Skala Tipografi Display & Hierarki (`src/styles.css`)

- `type-display-hero`: `clamp(2.5rem, 6.2vw, 5.25rem)`, weight 800, uppercase, leading `0.94`, tracking `-0.04em`.
- `type-display-section`: `clamp(1.875rem, 3.8vw, 3.25rem)`, weight 800, uppercase, leading `1`, tracking `-0.035em`.
- `type-heading` / `type-card-title`: weight 700, tracking rapat, hierarki jelas terhadap `type-body-lead` (`clamp(1.0625rem, 1.25vw, 1.1875rem)`) dan `type-body` (`1rem`, leading `1.65`).
- `type-stat-giant`: JetBrains Mono weight 700, `clamp(2.5rem, 5.2vw, 4.5rem)`, `tabular-nums`, leading `0.95`.

### 14.3 Komponen Presentasi Dasar Tegas (`src/components/site/nandara.tsx` & `src/components/ui/button.tsx`)

- **Sudut tegas**: `--radius-sharp: 2px`, `--radius-md: 4px`, `--radius-lg: 8px`.
- **Tombol**: primer emas di atas arang/terang (`GoldButton`, `Button variant="primary"`), sekunder outline tegas (`OutlineButton`, `Button variant="outline"` / `"outlineDark"`).
- **Kartu tegas**: `ArchitecturalCard` (sudut `2px`, border solid `1px`, opsi aksen garis sisi atas/kiri).
- **Garis pemisah gambar kerja**: `DraftingRule` (garis horizontal tipis dengan tick ujung vertikal + opsional label/meta mono).
- **Strip statistik angka raksasa**: `StatStrip` (grid bersekat garis dengan angka mono raksasa `tabular-nums`, hanya untuk data nyata/kebijakan).

### 14.4 Larangan Pola Desain (Wajib)

- Dilarang: gradasi pastel, bentuk blob/organik, emoji sebagai ikon, teks outline, starburst, glassmorphism (`backdrop-blur`), kata miring serif di judul, eyebrow `"01 — LABEL"`, latar grid blueprint, dan deretan kartu ikon berulang.

### 14.5 Keputusan Pemilik (30 Nov 2026)

- **Mono bukan untuk kalimat**: JetBrains Mono HANYA untuk label kecil uppercase, angka statistik raksasa, dan meta teknis singkat. DILARANG memakai mono untuk kalimat pernyataan, paragraf, atau judul tampil — semua kalimat memakai Plus Jakarta Sans. (Koreksi pemilik atas hero lama yang menulis kalimat pernyataan dengan `font-mono`.)
- **Kunci zoom cubit**: situs tidak boleh bisa di-pinch-zoom. Viewport `maximum-scale=1, user-scalable=no` (`src/routes/__root.tsx`) + `touch-action: pan-x pan-y` pada `html` (`src/styles.css`). Jangan dihapus saat mengubah meta/CSS dasar.

---

## 15. Gaya v3: "Minimalis Aesthetic" (keputusan pemilik, 1 Des 2026)

Menggantikan aturan kaku di §14 (sudut `2px`, judul serba `UPPERCASE`, bingkai garis vertikal `border-x`, dan `DraftingRule` berulang). Tujuan utamanya adalah **kenyamanan visual di HP maupun desktop** — tenang, lega, foto proyek asli sebagai pusat perhatian, jauh dari kesan template AI kaku.

### 15.1 Prinsip Visual v3

- **Kanvas terang yang lega**: latar utama `kapur` (`#F6F2EA`) tanpa bingkai garis tepi kaku. Whitespace memisahkan antar bagian secara alami.
- **Tipografi tenang (Title Case)**: judul memakai Plus Jakarta Sans bobot 500–600, Title Case (bukan serba kapital), tracking rapat (`-0.025em`), dengan 1–2 kata aksen `emas` (di atas foto/gelap) atau `emas-ink` (di atas terang). Aturan §14.5 tetap berlaku keras: JetBrains Mono hanya untuk label mikro opsional dan angka teknis, **tidak pernah** untuk kalimat atau paragraf.
- **Sudut lembut konsisten**: kartu & foto `16px` (`rounded-2xl`), hero & banner utama `20–24px` (`rounded-[24px]`), tombol kapsul (`rounded-full`) yang nyaman disentuh jempol di HP.
- **Nol over-icon**: tidak ada deretan ikon dekoratif pada hero, kartu layanan, maupun daftar keunggulan. Ikon hanya dipakai untuk fungsi nyata (menu HP, WhatsApp, panah tombol CTA, tanda `+` FAQ).
- **Alur scroll HP ringkas**: setiap section fokus pada satu pesan dengan ruang napas lega, strip angka di latar terang tanpa kotak berat, dan foto proyek dominan.

### 15.2 Yang Tidak Berubah

- Palet resmi PRD Bagian 12 (`arang #1C1A17`, `kapur #F6F2EA`, `pasir #EFE7D8`, `garis #E4D3A8`, `emas #C9A35A`, `emas-ink #7A5B26`, `bata #A4472E`).
- Font self-hosted Plus Jakarta Sans + JetBrains Mono.
- Kunci zoom cubit (`maximum-scale=1, user-scalable=no` di `__root.tsx` + `touch-action: pan-x pan-y` di `styles.css`).
- Dilarang: gradasi pastel, blob/organik, emoji sebagai ikon, teks outline, starburst, glassmorphism, serif miring di judul, eyebrow `"01 — LABEL"`, dan deretan kartu ikon berulang.

---

## 16. Migrasi shadcn + Gaya Referensi (keputusan pemilik, 1 Des 2026)

Pemilik memerintahkan homepage dirombak ke shadcn penuh dengan gaya referensi Steevlp × galeri interior.

- **Komponen ui/**: homepage, header, dan footer memakai komponen dari `src/components/ui/` (Button varian pill `pillGold`/`pillWhite`/`pillOutlineLight`/`pillOutlineDark`, Badge, Card). Varian Button lama (default/primary/dark/outline/secondary/ghost/destructive/link) dipertahankan untuk form/admin. `GoldButton`/`OutlineButton`/`GhostButton` di `nandara.tsx` menjadi pembungkus tipis ui Button agar halaman lain ikut bermigrasi tanpa perubahan pemakaian. Variabel shadcn dipetakan ke palet resmi (§15.2) di `styles.css` — warna slate bawaan tidak dipakai sebagai warna tampil.
- **Motion beUI**: token `--ease-out: cubic-bezier(0.16,1,0.3,1)`, `--ease-in-out: cubic-bezier(0.77,0,0.175,1)`, `--ease-drawer: cubic-bezier(0.32,0.72,0,1)`; tekan scale 0.97 dalam 100–160ms; animasi hanya `transform`+`opacity`; reveal scroll memakai paket `motion` (`motion/react`, `useReducedMotion`) lewat komponen `Reveal`; reduced-motion adalah state terdesain (tanpa transform besar). Registry `@beui` didaftarkan di `components.json`; instalasi komponen beUI lewat registry hanya bila jaringan menjangkau indeks live-nya.
- **Referensi komposisi**: Steevlp (hero foto terang full-bleed, CTA pill putih + lingkaran emas, strip statistik di bawah hero, kartu foto bertag pill, satu blok gelap berisi langkah kerja + foto lapangan) × galeri interior (kartu proyek besar dengan label di bawah kartu, stagger desktop/swipe HP, testimoni split, wordmark footer raksasa).
- §14.5 (aturan font) dan kunci zoom cubit tetap berlaku keras dan tidak diubah oleh bagian ini.

### 16.1 Penegasan Aturan Mono (keputusan pemilik, 1 Des 2026 malam)

Pemilik memprotes intro halaman Portofolio ("Proyek bangun dan renovasi yang sudah kami selesaikan…") tampil `font-mono`, dan pelanggaran yang sama ternyata menyebar ke intro semua halaman (lewat `PageHero`), breadcrumb, meta artikel, dan paragraf lain. Aturan ditegaskan kembali dan berlaku tanpa pengecualian:

- **`font-mono` (JetBrains Mono) HANYA untuk whitelist §14.5**: (a) angka statistik, (b) nomor WhatsApp/telepon, (c) nomor langkah (01/02/…), (d) badge/label mikro UPPERCASE (termasuk utilitas `label-mono`), (e) input kode akses `/pantau`, (f) mono fungsional admin.
- **Intro halaman, deskripsi, breadcrumb, meta (kategori/tanggal/timestamp), dan semua kalimat baca WAJIB Plus Jakarta Sans** — jangan pernah `font-mono` untuk kalimat, dalam redesign apa pun, dari siapa pun.
- Filter kategori yang opsi-nya bisa bertambah (Portofolio, Artikel): di HP (< `sm`) tampil sebagai **satu dropdown `Select` shadcn** full-width berlabel konteks; baris pill hanya di `sm` ke atas. Satu state filter mengendalikan keduanya.
- **Panel menu HP** (protes pemilik, 1 Des 2026 malam): panel dropdown hamburger WAJIB kartu melayang **solid penuh** — `bg-kapur` opak tanpa transparansi/`backdrop-blur` — menggantung tepat di **bawah** pill navbar (tidak menutupi logo/tombol tutup; z-index panel di bawah pill), selebar padding halaman, sudut `24px`, dengan `border-batu` + shadow tegas sebagai pembatas dari konten. Dilarang panel full-bleed/full-height sewarna latar tanpa pembatas (batasnya tak terlihat di atas latar kapur).

### 16.2 Halaman /links & Video Portofolio (keputusan pemilik, 1 Des 2026 malam)

- **Akar subdomain `link.nandara.tech` me-redirect 302 ke `/links`** (middleware server global di `src/start.ts`): hanya bila Host persis `link.nandara.tech` DAN path persis `/`. Path lain di subdomain itu (mis. `/portofolio`, `/media/...`) dan host lain (`nandara.tech`, `www`, preview) TIDAK di-redirect.
- **Halaman `/links`** adalah halaman link-in-bio untuk subdomain `link.nandara.tech`, strukturnya mengikuti referensi rfxvisual.space/links (cover + logo menimpa, nama, handle, tagline, ikon sosmed, tombol link pill, kartu proyek unggulan) tetapi dengan konsep visual Nandara (§15/§16: kapur, panel arang, aksen emas) — bukan tema gelap/oranye referensi. Halaman ini memakai **navbar & footer global yang sama** seperti halaman publik lain (konsistensi chrome ditegaskan pemilik; tanpa layout mandiri), dengan kolom konten sempit `max-w-[480px]` mobile-first di antaranya. Sosmed yang ditautkan: WhatsApp, Instagram `@nandara_build`, TikTok `@nandara_build` (Facebook belum ada — jangan ditampilkan).
- **Portofolio mendukung video MP4/WebM**: item media proyek punya `kind: "image" | "video"` (data lama tanpa `kind` = gambar). Video **hanya role `galeri`** — foto sebelum/sesudah selalu gambar (ditegakkan di UI admin + skema validasi). Upload video portofolio lewat scope `proyek` di `/api/admin/upload` (maks 50 MB; MOV ditolak untuk publik). Kartu proyek & strip homepage memutar video cover otomatis (muted, loop, tanpa suara) dengan badge mikro `label-mono` "Video"; halaman detail memutar video galeri dengan kontrol pemutar.
- **Portofolio terkelompok per kategori** (keputusan pemilik, 1 Des 2026 malam): halaman `/portofolio` TIDAK menampilkan satu grid panjang. Proyek terbit dikelompokkan per jenis pekerjaan — tiap kategori jadi satu seksi dengan heading kategori (`label-mono` emas-ink) + grid kartu ringkas di bawahnya, berlaku sama di HP dan desktop. Filter kategori tetap jalan: memilih satu kategori hanya menampilkan seksi itu; "Semua" menampilkan semua seksi berurutan. Satu seksi pada tampilan "Semua" maks **6 kartu**; bila lebih, tampilkan 6 + tautan "Lihat semua <kategori>" yang mengaktifkan filter kategori itu.

### 16.4 Cover /links = Banner Video 16:9 (keputusan pemilik, 2 Des 2026 malam)

- Cover di puncak halaman `/links` (yang sebelumnya foto `heroVilla`) diganti **banner video hero yang sama dengan homepage** (§16.3), tetapi **hanya sumber 16:9 (`HERO_VIDEO.desktop`) untuk semua viewport** — area cover /links memang tampil landscape juga di HP, jadi sumber 9:16 tidak dipakai di halaman ini.
- Pola pemutaran sama seperti hero homepage: `autoPlay`, `muted`, `loop`, `playsInline`, `preload="metadata"`, poster = foto `heroVilla`; pada `prefers-reduced-motion` video tidak dirender dan foto yang tampil. Chip "Jawa Timur" dan logo menimpa tepi bawah tidak berubah.

### 16.3 Banner Video Hero (keputusan pemilik, 1 Des 2026 malam)

- Media latar hero homepage adalah **banner video buatan pemilik** (`src/assets/hero-desktop.mp4` & `hero-mobile.mp4`, diekspor lewat `HERO_VIDEO` di `src/content/images.ts`): alur gambar kerja garis emas → realisasi fasad Klojen → kartu proyek → tagline "Dari gambar, jadi rumah." → logo. Video bersifat dekoratif (`aria-hidden`); judul, scrim, CTA, strip statistik, dan kartu mini /pantau di atasnya tidak berubah.
- **Dua sumber responsif per rasio**: `<source media="(max-width: 639px)">` memakai file **9:16** untuk HP, sumber default **16:9** untuk desktop. Keduanya memang didesain per rasio, jadi video tampil `object-cover` penuh tanpa pemotongan paksa. Pemutaran: `autoPlay`, `muted`, `loop`, `playsInline`, `preload="metadata"`.
- **Poster & fallback = foto hero** (`IMAGES.heroVilla`): menjadi `poster` video (jembatan LCP sebelum frame pertama) dan satu-satunya media yang tampil bila pengunjung mengaktifkan **`prefers-reduced-motion`** — pada mode itu video TIDAK autoplay dan tidak dirender; pola yang sama seperti `Reveal`/`useReducedMotion` (§16).
