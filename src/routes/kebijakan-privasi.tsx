import { createFileRoute } from "@tanstack/react-router";
import type { ReactNode } from "react";

import { GoldButton, Section } from "@/components/site/nandara";
import { CtaBand, PageHero } from "@/components/site/page-hero";
import { CONTACT, SITE, waLink } from "@/content/site";

/** Tanggal berlakunya versi kebijakan ini. Perbarui setiap kali isi kebijakan diubah. */
const DIPERBARUI = "30 November 2026";

export const Route = createFileRoute("/kebijakan-privasi")({
  head: () => ({
    meta: [
      { title: `Kebijakan Privasi | ${SITE.name}` },
      {
        name: "description",
        content:
          "Data apa yang dikumpulkan Nandara Build lewat form survei dan portal klien, untuk apa dipakai, di mana disimpan, dan cara meminta data Anda dihapus.",
      },
    ],
  }),
  component: KebijakanPrivasiPage,
});

const BAGIAN: { id: string; judul: string; isi: ReactNode }[] = [
  {
    id: "siapa-kami",
    judul: "Siapa kami",
    isi: (
      <p>
        {SITE.name} adalah jasa arsitek, perencanaan RAB, dan kontraktor bangun serta renovasi rumah
        tinggal yang melayani {SITE.area}. Dalam kebijakan ini, “kami” berarti {SITE.name} sebagai
        pihak yang menentukan tujuan dan cara pemrosesan data pribadi Anda di website ini. Kebijakan
        ini disusun dengan mengacu pada Undang-Undang No. 27 Tahun 2022 tentang Pelindungan Data
        Pribadi (UU PDP).
      </p>
    ),
  },
  {
    id: "data-yang-dikumpulkan",
    judul: "Data yang kami kumpulkan",
    isi: (
      <>
        <p>Kami hanya mengumpulkan data yang Anda isi sendiri atau yang perlu untuk proyek Anda.</p>
        <h3>Form jadwal survei (halaman Kontak)</h3>
        <ul>
          <li>Nama</li>
          <li>Nomor WhatsApp</li>
          <li>Kota atau lokasi proyek</li>
          <li>Jenis pekerjaan yang dibutuhkan</li>
          <li>Tanggal dan waktu survei yang Anda pilih (bila diisi)</li>
          <li>Catatan tambahan (bila diisi)</li>
          <li>Halaman website tempat form dikirim</li>
        </ul>
        <h3>Portal klien (Pantau Proyek)</h3>
        <p>
          Untuk klien yang sudah menandatangani SPK, kami menyimpan nama, nomor WhatsApp, data
          proyek (judul, lokasi, jadwal, nilai kontrak, progres, tahapan, dan termin pembayaran),
          serta foto progres dan dokumen proyek seperti RAB dan SPK. Saat masuk ke portal, Anda
          memasukkan kode akses dan 4 digit terakhir nomor WhatsApp; data ini hanya dipakai untuk
          memastikan Anda pemilik proyek tersebut.
        </p>
        <h3>Data teknis</h3>
        <p>
          Seperti website pada umumnya, server mencatat alamat IP sementara untuk membatasi
          pengiriman form dan percobaan masuk yang berlebihan (perlindungan dari spam dan
          penyalahgunaan).
        </p>
      </>
    ),
  },
  {
    id: "tujuan",
    judul: "Untuk apa data dipakai",
    isi: (
      <ul>
        <li>Menghubungi Anda lewat WhatsApp untuk konsultasi dan menjadwalkan survei.</li>
        <li>Menyiapkan desain, RAB, dan penawaran sesuai lokasi dan kebutuhan Anda.</li>
        <li>Bagi klien: melaporkan progres, termin pembayaran, dan dokumen proyek di portal.</li>
        <li>Menjaga keamanan website dari spam dan akses yang tidak sah.</li>
      </ul>
    ),
  },
  {
    id: "dasar-pemrosesan",
    judul: "Dasar pemrosesan",
    isi: (
      <p>
        Data dari form survei kami proses atas persetujuan Anda, yang Anda berikan saat mengirim
        form. Data klien di portal kami proses untuk melaksanakan perjanjian kerja (SPK) yang sudah
        disepakati. Kami tidak menjual, menyewakan, atau membagikan data Anda kepada pihak lain
        untuk keperluan pemasaran.
      </p>
    ),
  },
  {
    id: "penyimpanan",
    judul: "Di mana data disimpan dan siapa yang dapat melihatnya",
    isi: (
      <>
        <p>
          Data disimpan di database dan penyimpanan file{" "}
          <a href="https://appwrite.io" target="_blank" rel="noreferrer">
            Appwrite
          </a>{" "}
          yang dikelola {SITE.name}. Database tidak dapat dibaca publik; hanya server website kami
          yang mengaksesnya.
        </p>
        <ul>
          <li>Data form survei hanya dapat dilihat oleh tim {SITE.name} lewat dashboard admin.</li>
          <li>
            Foto progres dan dokumen proyek disimpan terpisah secara privat, dan hanya dapat dibuka
            oleh tim kami serta klien pemilik proyek selama akses portalnya aktif.
          </li>
          <li>
            Jika Anda memilih melanjutkan percakapan lewat WhatsApp, pesan Anda juga tunduk pada
            kebijakan privasi WhatsApp.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "masa-simpan",
    judul: "Berapa lama data disimpan",
    isi: (
      <p>
        Data disimpan selama masih diperlukan untuk tujuan di atas, misalnya selama proses
        konsultasi, pelaksanaan proyek, dan masa garansi, atau selama diwajibkan peraturan. Setelah
        tidak diperlukan lagi, atau bila Anda memintanya, data akan kami hapus.
      </p>
    ),
  },
  {
    id: "hak-anda",
    judul: "Hak Anda sebagai pemilik data",
    isi: (
      <>
        <p>Sesuai UU PDP, Anda berhak untuk:</p>
        <ul>
          <li>mendapat informasi tentang data apa yang kami simpan dan untuk apa;</li>
          <li>mengakses dan meminta salinan data pribadi Anda;</li>
          <li>memperbaiki data yang keliru atau tidak lengkap;</li>
          <li>meminta data Anda dihapus atau pemrosesannya dihentikan;</li>
          <li>menarik kembali persetujuan yang sudah Anda berikan;</li>
          <li>meminta pemrosesan data Anda ditunda atau dibatasi.</li>
        </ul>
      </>
    ),
  },
  {
    id: "permintaan",
    judul: "Cara meminta akses, perbaikan, atau penghapusan data",
    isi: (
      <>
        <p>
          Kirim permintaan Anda lewat WhatsApp ke{" "}
          <a
            href={waLink("menghapus atau memperbaiki data pribadi saya")}
            target="_blank"
            rel="noreferrer"
          >
            {CONTACT.whatsappDisplay}
          </a>{" "}
          atau pesan langsung Instagram{" "}
          <a href={CONTACT.instagram.url} target="_blank" rel="noreferrer">
            {CONTACT.instagram.handle}
          </a>
          . Sebutkan nama dan nomor WhatsApp yang Anda pakai saat mengisi form agar kami dapat
          menemukan data Anda.
        </p>
        <p>
          Kami akan memastikan permintaan benar dari pemilik data, lalu menindaklanjutinya dan
          memberi kabar setelah selesai, dalam jangka waktu yang ditetapkan UU PDP.
        </p>
      </>
    ),
  },
  {
    id: "cookie",
    judul: "Cookie",
    isi: (
      <p>
        Website ini memakai cookie hanya untuk menjaga sesi masuk di portal klien dan dashboard
        admin. Cookie tersebut terenkripsi dan tidak dipakai untuk iklan. Bila kami mengaktifkan
        layanan analitik untuk mengukur jumlah kunjungan, data yang dipakai bersifat statistik dan
        akan kami cantumkan di halaman ini.
      </p>
    ),
  },
  {
    id: "perubahan",
    judul: "Perubahan kebijakan",
    isi: (
      <p>
        Kebijakan ini dapat kami perbarui bila ada perubahan layanan atau peraturan. Versi terbaru
        selalu tersedia di halaman ini, dengan tanggal pembaruan di bagian atas.
      </p>
    ),
  },
];

function KebijakanPrivasiPage() {
  return (
    <>
      <PageHero
        label="Kebijakan privasi"
        title="Kebijakan privasi"
        intro={`Data apa yang kami kumpulkan, untuk apa, di mana disimpan, dan bagaimana Anda bisa meminta data dihapus. Diperbarui ${DIPERBARUI}.`}
      />

      <Section inner="pt-10 md:pt-14">
        <div className="grid gap-12 lg:grid-cols-[16rem_1fr]">
          <nav aria-label="Isi kebijakan" className="lg:sticky lg:top-24 lg:self-start">
            <p className="text-[0.8125rem] font-medium text-abu">Isi halaman</p>
            <ol className="mt-4 space-y-2.5 text-sm">
              {BAGIAN.map((b) => (
                <li key={b.id}>
                  <a
                    href={`#${b.id}`}
                    className="text-beton underline-offset-4 hover:text-arang hover:underline"
                  >
                    {b.judul}
                  </a>
                </li>
              ))}
            </ol>
          </nav>

          <div className="max-w-[44rem]">
            {BAGIAN.map((b) => (
              <section
                key={b.id}
                id={b.id}
                aria-labelledby={`${b.id}-judul`}
                className="scroll-mt-24 border-t border-garis py-8 first:border-t-0 first:pt-0"
              >
                <h2
                  id={`${b.id}-judul`}
                  className="text-[1.5rem] font-normal leading-tight tracking-[-0.02em] text-arang sm:text-[1.75rem]"
                >
                  {b.judul}
                </h2>
                <div className="mt-4 space-y-4 text-base leading-relaxed text-beton [&_a]:text-emas-ink [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:text-arang [&_h3]:pt-2 [&_h3]:text-[0.875rem] [&_h3]:font-semibold [&_h3]:text-arang [&_li]:pl-1 [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
                  {b.isi}
                </div>
              </section>
            ))}
          </div>
        </div>
      </Section>

      <CtaBand
        title="Ada pertanyaan soal data Anda?"
        body="Hubungi kami lewat WhatsApp. Survei dan konsultasi tetap gratis."
      >
        <GoldButton href={waLink("bertanya soal data pribadi saya")}>Chat WhatsApp</GoldButton>
      </CtaBand>
    </>
  );
}
