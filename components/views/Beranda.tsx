"use client";
import { useState } from "react";
import Image from "next/image";
import type { View } from "@/app/page";

interface BerandaProps {
  setActiveView: (v: View) => void;
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const alerts = [
  {
    date: "1 Agustus 2026",
    text: "Kebijakan Privasi Meta Diperbarui — Perubahan cara Meta menggunakan data wajah pengguna mulai berlaku. Tinjau dan perbarui pengaturan privasi Anda.",
    tag: "Meta",
    icon: "M",
    color: "bg-blue-500",
  },
  {
    date: "28 Juli 2026",
    text: "TikTok Perbarui Pedoman Komunitas terkait Konten Intim Non-Konsensual — Mekanisme pelaporan kini dipercepat menjadi 24 jam.",
    tag: "TikTok",
    icon: "TT",
    color: "bg-neutral-800",
  },
  {
    date: "20 Juli 2026",
    text: "Kominfo: Tenggat Respons PSE Diperpendek Menjadi 24 Jam — PSE yang tidak merespons surat takedown resmi dapat dikenai sanksi pemblokiran.",
    tag: "Regulasi",
    icon: "📋",
    color: "bg-rose-500",
  },
];

interface Article {
  title: string;
  desc: string;
  body: string;
  tag: string;
  readTime: string;
  date: string;
  imgUrl: string;
  imgAlt: string;
}

const articles: Article[] = [
  {
    title: "Cara Melindungi Diri dari Penyebaran Foto AI",
    desc: "Panduan langkah demi langkah untuk mengamankan identitas digital Anda dari manipulasi gambar berbasis kecerdasan buatan.",
    body: `Penyebaran foto hasil manipulasi AI (deepfake) merupakan ancaman nyata bagi privasi digital. Pelaku dapat menggunakan wajah korban untuk membuat konten yang merusak reputasi.

**Langkah Perlindungan yang Bisa Anda Lakukan:**

1. Batasi foto wajah di media sosial — atur visibilitas ke mode "Hanya Teman".
2. Aktifkan fitur Face Recognition Guard di Meta (Instagram & Facebook).
3. Gunakan watermark digital pada foto-foto penting sebagai tanda identitas.
4. Jika menemukan konten deepfake tentang diri Anda, dokumentasikan segera dengan screenshot + URL, lalu ajukan takedown melalui SOLIVASI RTBF.
5. Laporkan ke Subdit Siber Polri jika konten bersifat pornografi atau mencemarkan nama baik (UU ITE Pasal 27 ayat 3).`,
    tag: "Keamanan Digital",
    readTime: "5 mnt",
    date: "2 Agustus 2026",
    imgUrl: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=80",
    imgAlt: "Keamanan digital dan privasi foto",
  },
  {
    title: "Memahami Hak Cipta Gambar Digital",
    desc: "Hak hukum Anda atas konten visual yang Anda buat dan cara menegakkannya melalui jalur yang tersedia di Indonesia.",
    body: `Setiap karya visual digital yang Anda buat dilindungi secara otomatis oleh Hak Cipta berdasarkan UU No. 28 Tahun 2014 tentang Hak Cipta Indonesia. Anda tidak perlu mendaftarkan karya untuk mendapatkan perlindungan hukum.

**Hak yang Anda Miliki:**

- **Hak Moral** — Hak untuk diakui sebagai pencipta dan mencegah perubahan yang merusak karya Anda.
- **Hak Ekonomi** — Hak eksklusif untuk mereproduksi, mendistribusikan, dan mendapatkan manfaat ekonomi dari karya Anda.

**Cara Menegakkan Hak:**

1. Simpan bukti orisinalitas (file RAW, metadata EXIF, atau timestamp unggahan pertama).
2. Kirim surat DMCA takedown ke platform yang memuat konten tanpa izin.
3. Ajukan permohonan resmi melalui SOLIVASI RTBF untuk mendapatkan surat hukum berbasis UU ITE.`,
    tag: "Hak Cipta",
    readTime: "7 mnt",
    date: "28 Juli 2026",
    imgUrl: "https://images.unsplash.com/photo-1589829545856-d10d557cf95f?w=800&q=80",
    imgAlt: "Dokumen hukum dan hak cipta",
  },
  {
    title: "Prosedur Hukum Takedown di Indonesia",
    desc: "Alur resmi pengajuan permintaan penghapusan konten kepada PSE dan Kemenkomdigi berdasarkan UU ITE.",
    body: `Pengajuan takedown konten ilegal di Indonesia memiliki jalur resmi yang diatur dalam Peraturan Menteri Kominfo No. 5 Tahun 2020 dan UU ITE Pasal 26.

**Alur Resmi Takedown (5 Langkah):**

1. **Identifikasi Konten** — Catat URL spesifik, nama platform, dan jenis pelanggaran yang terjadi.
2. **Kumpulkan Bukti** — Screenshot dengan metadata waktu (timestamp) dan hash SHA-256 file bukti.
3. **Surat ke Platform/PSE** — Kirim permintaan resmi mengutip UU ITE Pasal 26 (Right to Be Forgotten) atau Pasal 27 (Konten Terlarang).
4. **Surat ke Kemenkomdigi** — Jika PSE tidak merespons dalam 14 hari, eskalasi ke Kementerian Komunikasi dan Digital.
5. **Laporan Polri** — Untuk kasus dengan unsur pidana (NCII, pencemaran nama baik), laporkan ke Subdit IV Siber Bareskrim.

Platform SOLIVASI RTBF mengotomatiskan langkah 3–5 sekaligus secara resmi.`,
    tag: "Hukum",
    readTime: "9 mnt",
    date: "20 Juli 2026",
    imgUrl: "https://images.unsplash.com/photo-1436450412740-6b988f486c6b?w=800&q=80",
    imgAlt: "Prosedur hukum dan pengadilan",
  },
  {
    title: "Statistik Kasus NCII di Indonesia 2024",
    desc: "Data dan tren terbaru kasus distribusi konten intim non-konsensual serta dampaknya terhadap korban.",
    body: `Non-Consensual Intimate Images (NCII) — atau dikenal sebagai "revenge porn" — merupakan salah satu bentuk kekerasan berbasis gender online yang paling merusak psikologis korban.

**Data Terkini (Komnas Perempuan & SAFEnet 2024):**

- 89% korban NCII di Indonesia adalah perempuan.
- 62% kasus terjadi melalui WhatsApp, Telegram, dan situs anonim.
- Korban rata-rata membutuhkan 3–6 bulan untuk menghapus konten tanpa bantuan hukum.
- Dengan platform otomatisasi hukum, waktu respons diperpendek menjadi rata-rata 48 jam.

**Dampak Psikologis yang Dilaporkan:**

- Depresi dan kecemasan sosial: 78% korban.
- Kehilangan pekerjaan atau kesempatan karier: 34%.
- Penarikan diri dari media sosial: 91%.

Data ini menegaskan perlunya akses cepat ke layanan perlindungan hukum digital seperti RTBF.`,
    tag: "Data & Statistik",
    readTime: "6 mnt",
    date: "15 Juli 2026",
    imgUrl: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=800&q=80",
    imgAlt: "Data statistik dan analitik",
  },
  {
    title: "Apa Itu Right to Be Forgotten (RTBF)?",
    desc: "Memahami hak hukum untuk menghapus informasi pribadi dari internet dan cara memanfaatkannya di Indonesia.",
    body: `Right to Be Forgotten (RTBF) atau "Hak untuk Dilupakan" adalah hak seseorang untuk meminta penghapusan informasi pribadi yang sudah tidak relevan, tidak akurat, atau merugikan dari internet dan mesin pencari.

**Dasar Hukum di Indonesia:**

- **UU No. 27 Tahun 2022 tentang Perlindungan Data Pribadi (UU PDP)** — Pasal 8 menjamin hak subjek data untuk meminta penghapusan data yang tidak relevan.
- **UU ITE Pasal 26** — Mengatur penghapusan informasi tidak relevan dari platform PSE (Penyelenggara Sistem Elektronik).

**Siapa yang Bisa Mengajukan RTBF?**

- Korban penyebaran foto atau video intim tanpa izin (NCII).
- Seseorang yang nama atau identitasnya muncul dalam konteks yang menyesatkan.
- Individu yang data pribadinya disimpan atau disebarkan tanpa persetujuan.

Melalui SOLIVASI RTBF, Anda cukup mengisi formulir sekali. Sistem akan menggenerate tiga surat resmi sekaligus ke Platform/PSE, Kemenkomdigi, dan Polri.`,
    tag: "Edukasi",
    readTime: "8 mnt",
    date: "10 Juli 2026",
    imgUrl: "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?w=800&q=80",
    imgAlt: "Edukasi hak digital dan privasi",
  },
  {
    title: "Cara Mengumpulkan Bukti Digital yang Sah",
    desc: "Teknik forensik digital sederhana untuk mendokumentasikan pelanggaran secara sah sebelum mengajukan laporan.",
    body: `Bukti digital yang dikumpulkan dengan benar adalah fondasi dari setiap permohonan takedown atau laporan polisi yang berhasil.

**Prinsip Utama: Jangan Ubah File Aslinya**

Setiap modifikasi pada file dapat melemahkan nilai pembuktiannya di pengadilan atau sidang administrasi.

**Langkah Pengumpulan Bukti yang Sah:**

1. **Screenshot Terverifikasi** — Gunakan fitur screenshot bawaan OS agar metadata waktu sistem terjaga.
2. **Catat URL Lengkap** — Termasuk semua parameter dan timestamp yang ada di URL.
3. **Hitung Hash SHA-256** — Simpan hash file bukti untuk membuktikan file tidak dimanipulasi sejak dikumpulkan.
4. **Arsip Halaman Web** — Gunakan web.archive.org atau archive.today untuk mengarsipkan URL sebelum konten dihapus pelaku.
5. **Sertakan Metadata** — Data EXIF pada foto atau metadata dokumen bisa menjadi bukti tambahan yang kuat.

Saat mengunggah bukti ke SOLIVASI RTBF, sistem secara otomatis menghitung dan mencatat hash SHA-256 untuk Anda.`,
    tag: "Panduan",
    readTime: "10 mnt",
    date: "5 Juli 2026",
    imgUrl: "https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&q=80",
    imgAlt: "Forensik digital dan bukti elektronik",
  },
];

// ─── Article Modal ─────────────────────────────────────────────────────────────

function ArticleModal({ article, onClose }: { article: Article; onClose: () => void }) {
  const renderBody = (text: string) => {
    return text.split("\n").map((line, i) => {
      if (!line.trim()) return <div key={i} className="h-2" />;
      const parts = line.split(/\*\*([^*]+)\*\*/g);
      return (
        <p key={i} className="text-base text-neutral-700 leading-relaxed">
          {parts.map((part, j) =>
            j % 2 === 1
              ? <strong key={j} className="font-bold text-neutral-900">{part}</strong>
              : part
          )}
        </p>
      );
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 bg-white w-full sm:max-w-2xl rounded-t-3xl sm:rounded-2xl shadow-2xl max-h-[92vh] flex flex-col overflow-hidden">
        {/* Banner Image */}
        <div className="relative w-full h-52 flex-shrink-0">
          <Image
            src={article.imgUrl}
            alt={article.imgAlt}
            fill
            className="object-cover"
            sizes="(max-width: 640px) 100vw, 672px"
            unoptimized
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
          <button
            onClick={onClose}
            className="absolute top-4 right-4 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-neutral-700 hover:bg-white transition-colors shadow-md"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
          <div className="absolute bottom-4 left-5">
            <span className="text-xs font-bold bg-rose-500 text-white px-3 py-1 rounded-full">
              {article.tag}
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto overscroll-contain px-6 py-5">
          <div className="flex items-center gap-3 text-sm text-neutral-400 mb-3">
            <span>{article.date}</span>
            <span>·</span>
            <span>{article.readTime} baca</span>
          </div>
          <h2 className="text-xl font-black text-neutral-900 leading-tight mb-5">
            {article.title}
          </h2>
          <div className="space-y-1">
            {renderBody(article.body)}
          </div>
        </div>

        {/* Footer CTA */}
        <div className="flex-shrink-0 px-6 py-4 border-t border-neutral-100 bg-white">
          <p className="text-xs text-neutral-400 mb-3 text-center">
            Butuh bantuan hukum? Platform kami siap membantu Anda mengajukan permohonan resmi.
          </p>
          <button
            onClick={onClose}
            className="w-full bg-rose-500 text-white text-sm font-bold tracking-wide rounded-xl py-3.5 hover:bg-rose-600 shadow-md shadow-rose-200 transition-all"
          >
            Ajukan Laporan Saya Sekarang →
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Article Card ──────────────────────────────────────────────────────────────

function ArticleCard({ article, onClick }: { article: Article; onClick: () => void }) {
  return (
    <article
      onClick={onClick}
      className="bg-white border border-rose-100 rounded-2xl overflow-hidden shadow-md hover:shadow-lg hover:shadow-rose-100/60 hover:-translate-y-0.5 transition-all duration-300 group cursor-pointer flex flex-col"
    >
      <div className="relative w-full h-44 overflow-hidden flex-shrink-0">
        <Image
          src={article.imgUrl}
          alt={article.imgAlt}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-500"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          unoptimized
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
        <div className="absolute top-3 left-3">
          <span className="text-xs font-bold bg-rose-500 text-white px-2.5 py-1 rounded-full shadow-sm">
            {article.tag}
          </span>
        </div>
      </div>

      <div className="flex flex-col gap-2.5 p-5 flex-1">
        <div className="flex items-center gap-2 text-xs text-neutral-400">
          <span>{article.date}</span>
          <span>·</span>
          <span>{article.readTime} baca</span>
        </div>

        <h3 className="text-base font-bold text-neutral-900 leading-snug group-hover:text-rose-600 transition-colors">
          {article.title}
        </h3>

        <p className="text-sm text-neutral-500 leading-relaxed flex-1 line-clamp-3">
          {article.desc}
        </p>

        <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-rose-500 group-hover:text-rose-600 transition-colors pt-1">
          Baca Selengkapnya
          <svg className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </article>
  );
}

// ─── Main Component ────────────────────────────────────────────────────────────

export default function Beranda({ setActiveView }: BerandaProps) {
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);

  return (
    <div className="flex flex-col">

      {/* Article Modal */}
      {selectedArticle && (
        <ArticleModal article={selectedArticle} onClose={() => setSelectedArticle(null)} />
      )}

      {/* ── Hero Banner ── */}
      <section className="bg-gradient-to-b from-white via-rose-50/30 to-white px-4 sm:px-6 py-16 md:py-24 border-b border-neutral-100">
        <div className="max-w-4xl mx-auto text-center">
          {/* Eyebrow Badge */}
          <span className="inline-flex items-center gap-2 bg-rose-50 text-rose-600 text-xs font-bold tracking-widest uppercase px-4 py-1.5 rounded-full border border-rose-100 mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
            Platform Perlindungan Privasi Digital
          </span>

          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight text-neutral-900 mb-5">
            Lindungi Hak Digital Anda.
            <br />
            <span className="text-rose-500">Ajukan Takedown Sekarang.</span>
          </h1>

          <p className="text-base md:text-lg text-neutral-500 max-w-2xl mx-auto mb-10 leading-relaxed">
            SOLIVASI RTBF membantu Anda mengajukan permohonan penghapusan konten ilegal secara cepat, aman, dan berbasis hukum Indonesia (UU ITE &amp; UU Pornografi).
          </p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => setActiveView("ajukan")}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-rose-500 text-white text-sm font-bold tracking-wide rounded-xl hover:bg-rose-600 shadow-lg shadow-rose-200 transition-all"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
              </svg>
              Ajukan Takedown
            </button>
            <button
              onClick={() => setActiveView("lacak")}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 bg-white text-neutral-700 text-sm font-bold tracking-wide rounded-xl border border-neutral-200 hover:border-rose-300 hover:text-rose-600 shadow-sm transition-all"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              Lacak Laporan
            </button>
          </div>
        </div>
      </section>

      {/* ── Stats Bar ── */}
      <section className="bg-white border-b border-neutral-100 px-4 sm:px-6 py-8">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 md:gap-0 md:divide-x md:divide-neutral-100">
          {[
            { value: "1.240+", label: "Laporan Diproses" },
            { value: "94%",    label: "Tingkat Keberhasilan" },
            { value: "48 Jam", label: "Rata-rata Respons" },
            { value: "12 PSE", label: "Platform Didukung" },
          ].map((stat, i) => (
            <div key={i} className="text-center md:px-8">
              <div className="text-2xl md:text-3xl font-black text-neutral-900">{stat.value}</div>
              <div className="text-sm text-neutral-400 mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Alert Banners ── */}
      <section className="px-4 sm:px-6 py-10 border-b border-neutral-100 bg-neutral-50/50">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-base font-black tracking-tight text-neutral-900">
                Pembaruan Kebijakan Platform
              </h2>
              <p className="text-sm text-neutral-400 mt-0.5">
                Pantau perubahan kebijakan terbaru yang memengaruhi hak digital Anda.
              </p>
            </div>
            <span className="text-sm text-neutral-400">{alerts.length} terbaru</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {alerts.map((alert, i) => (
              <div
                key={i}
                className="bg-white border border-neutral-200 rounded-2xl p-5 flex gap-4 hover:border-rose-200 hover:shadow-md hover:shadow-rose-50 transition-all duration-300 cursor-default"
              >
                <div className={`flex-shrink-0 w-9 h-9 rounded-xl ${alert.color} flex items-center justify-center shadow-sm`}>
                  <span className="text-white text-xs font-black">{alert.icon}</span>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                    <span className="text-xs font-bold bg-rose-50 text-rose-600 border border-rose-100 px-2 py-0.5 rounded-md">
                      {alert.tag}
                    </span>
                    <span className="text-xs text-neutral-400">{alert.date}</span>
                  </div>
                  <p className="text-sm leading-relaxed text-neutral-700">{alert.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Article Grid ── */}
      <section className="px-4 sm:px-6 py-12 border-b border-neutral-100 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-baseline justify-between mb-8">
            <div>
              <h2 className="text-base font-black tracking-tight text-neutral-900">Pusat Pengetahuan</h2>
              <p className="text-sm text-neutral-400 mt-0.5">
                Edukasi hukum dan panduan perlindungan digital untuk Anda.
              </p>
            </div>
            <span className="text-sm font-semibold text-rose-500">
              {articles.length} Artikel
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {articles.map((article, i) => (
              <ArticleCard
                key={i}
                article={article}
                onClick={() => setSelectedArticle(article)}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-neutral-900 text-white px-4 sm:px-6 py-12">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-8 h-8 bg-rose-500 rounded-xl flex items-center justify-center shadow-sm">
                  <span className="text-white text-xs font-black">SR</span>
                </div>
                <span className="text-sm font-black tracking-widest uppercase">SOLIVASI RTBF</span>
              </div>
              <p className="text-sm text-neutral-400 max-w-xs leading-relaxed">
                Platform perlindungan hak digital berbasis hukum Indonesia untuk korban penyebaran konten ilegal.
              </p>
            </div>
            <nav className="flex flex-wrap gap-x-6 gap-y-2">
              {["Tentang Kami", "Kontak", "Kebijakan Privasi", "Syarat & Ketentuan", "FAQ"].map((link) => (
                <button key={link} className="text-sm text-neutral-400 hover:text-rose-400 transition-colors">
                  {link}
                </button>
              ))}
            </nav>
          </div>
          <div className="border-t border-neutral-800 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <p className="text-sm text-neutral-500">
              © 2026 SOLIVASI RTBF. Dibuat dengan dukungan UU ITE &amp; UU Pornografi Indonesia.
            </p>
            <p className="text-sm text-neutral-600">v1.0.0 — Fase Awal</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
