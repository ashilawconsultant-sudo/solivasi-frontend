"use client";
import type { View } from "@/app/page";

interface BerandaProps {
  setActiveView: (v: View) => void;
}

const alerts = [
  { date: "1 Agustus", text: "Kebijakan Privasi Meta Diperbarui — Tinjau perubahan terbaru.", tag: "Meta" },
  { date: "28 Juli", text: "TikTok Perbarui Pedoman Komunitas terkait Konten Intim.", tag: "TikTok" },
  { date: "20 Juli", text: "Kominfo: Tenggat Respons PSE Diperpendek Menjadi 24 Jam.", tag: "Regulasi" },
];

const articles = [
  {
    title: "Cara Melindungi Diri dari Penyebaran Foto AI",
    desc: "Panduan langkah demi langkah untuk mengamankan identitas digital Anda dari manipulasi gambar berbasis kecerdasan buatan.",
    tag: "Keamanan Digital",
    readTime: "5 mnt",
  },
  {
    title: "Memahami Hak Cipta Gambar Digital",
    desc: "Hak hukum Anda atas konten visual yang Anda buat dan cara menegakkannya melalui jalur yang tersedia di Indonesia.",
    tag: "Hak Cipta",
    readTime: "7 mnt",
  },
  {
    title: "Prosedur Hukum Takedown di Indonesia",
    desc: "Alur resmi pengajuan permintaan penghapusan konten kepada PSE dan Kemenkomdigi berdasarkan UU ITE.",
    tag: "Hukum",
    readTime: "9 mnt",
  },
  {
    title: "Statistik Kasus NCII di Indonesia 2024",
    desc: "Data dan tren terbaru kasus distribusi konten intim non-konsensual serta dampaknya terhadap korban.",
    tag: "Data & Statistik",
    readTime: "6 mnt",
  },
  {
    title: "Apa Itu Right to Be Forgotten (RTBF)?",
    desc: "Memahami hak hukum untuk menghapus informasi pribadi dari internet dan cara memanfaatkannya di Indonesia.",
    tag: "Edukasi",
    readTime: "8 mnt",
  },
  {
    title: "Cara Mengumpulkan Bukti Digital yang Sah",
    desc: "Teknik forensik digital sederhana untuk mendokumentasikan pelanggaran secara sah sebelum mengajukan laporan.",
    tag: "Panduan",
    readTime: "10 mnt",
  },
];

export default function Beranda({ setActiveView }: BerandaProps) {
  return (
    <div className="flex flex-col">
      {/* ── Hero Banner ── */}
      <section className="border-b border-black bg-black text-white px-4 sm:px-6 py-12 md:py-20">
        <div className="max-w-4xl mx-auto">
          <p className="text-xs font-bold tracking-[0.3em] uppercase text-neutral-400 mb-4">
            Platform Perlindungan Privasi Digital
          </p>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight leading-tight mb-6">
            Lindungi Hak Digital Anda.<br />
            <span className="text-neutral-400">Ajukan Takedown Sekarang.</span>
          </h1>
          <p className="text-sm md:text-base text-neutral-400 max-w-xl mb-8 leading-relaxed">
            SOLIVASI RTBF membantu Anda mengajukan permohonan penghapusan konten ilegal secara cepat, aman, dan berbasis hukum Indonesia (UU ITE & UU Pornografi).
          </p>
          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={() => setActiveView("ajukan")}
              className="px-6 py-3 bg-white text-black text-sm font-bold tracking-wide uppercase hover:bg-neutral-100 transition-colors"
            >
              Ajukan Takedown
            </button>
            <button
              onClick={() => setActiveView("lacak")}
              className="px-6 py-3 border border-white text-white text-sm font-bold tracking-wide uppercase hover:bg-white/10 transition-colors"
            >
              Lacak Laporan
            </button>
          </div>
        </div>
      </section>

      {/* ── Alert Banners ── */}
      <section className="border-b border-black px-4 sm:px-6 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-xs font-black tracking-[0.25em] uppercase text-black">
              Pembaruan Kebijakan Platform
            </h2>
            <span className="text-xs text-neutral-400">{alerts.length} terbaru</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {alerts.map((alert, i) => (
              <div
                key={i}
                className="border border-black p-4 flex gap-3 hover:bg-neutral-50 transition-colors cursor-pointer"
              >
                <div className="flex-shrink-0 w-px bg-black" />
                <div>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span className="text-xs font-black bg-black text-white px-1.5 py-0.5 tracking-wide">
                      {alert.tag}
                    </span>
                    <span className="text-xs text-neutral-400">{alert.date}</span>
                  </div>
                  <p className="text-xs leading-relaxed text-black">{alert.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Stats Bar ── */}
      <section className="border-b border-black bg-neutral-50 px-4 sm:px-6 py-6">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-0 divide-x divide-black">
          {[
            { value: "1.240+", label: "Laporan Diproses" },
            { value: "94%", label: "Tingkat Keberhasilan" },
            { value: "48 Jam", label: "Rata-rata Respons" },
            { value: "12 PSE", label: "Platform Didukung" },
          ].map((stat, i) => (
            <div key={i} className="px-4 md:px-8 py-2 first:pl-0 last:pr-0">
              <div className="text-2xl md:text-3xl font-black text-black">{stat.value}</div>
              <div className="text-xs text-neutral-500 mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Article Grid ── */}
      <section className="px-4 sm:px-6 py-10 border-b border-black">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-baseline justify-between mb-6">
            <h2 className="text-xs font-black tracking-[0.25em] uppercase text-black">
              Pusat Pengetahuan
            </h2>
            <button className="text-xs text-neutral-400 hover:text-black transition-colors underline underline-offset-4">
              Semua Artikel →
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-px bg-black">
            {articles.map((article, i) => (
              <article
                key={i}
                className="bg-white p-5 md:p-6 flex flex-col gap-3 hover:bg-neutral-50 transition-colors group cursor-pointer"
              >
                {/* Thumbnail Placeholder */}
                <div className="w-full h-32 bg-neutral-100 border border-neutral-200 flex items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 opacity-10">
                    {[...Array(9)].map((_, j) => (
                      <div key={j} className="border border-black" />
                    ))}
                  </div>
                  <svg className="w-8 h-8 text-neutral-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold border border-black px-1.5 py-0.5 tracking-wide">
                    {article.tag}
                  </span>
                  <span className="text-xs text-neutral-400">{article.readTime} baca</span>
                </div>

                <h3 className="text-sm font-bold text-black leading-snug group-hover:underline underline-offset-2">
                  {article.title}
                </h3>

                <p className="text-xs text-neutral-500 leading-relaxed flex-1">
                  {article.desc}
                </p>

                <button className="text-xs font-bold tracking-wide text-black border-b border-black pb-0.5 self-start hover:text-neutral-600 transition-colors">
                  Baca Selengkapnya →
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-black text-white px-4 sm:px-6 py-10">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 bg-white rounded-sm flex items-center justify-center">
                  <span className="text-black text-xs font-black">SR</span>
                </div>
                <span className="text-sm font-black tracking-widest uppercase">SOLIVASI RTBF</span>
              </div>
              <p className="text-xs text-neutral-500 max-w-xs leading-relaxed">
                Platform perlindungan hak digital berbasis hukum Indonesia untuk korban penyebaran konten ilegal.
              </p>
            </div>
            <nav className="flex flex-wrap gap-x-6 gap-y-2">
              {["Tentang Kami", "Kontak", "Kebijakan Privasi", "Syarat & Ketentuan", "FAQ"].map((link) => (
                <button key={link} className="text-xs text-neutral-400 hover:text-white transition-colors">
                  {link}
                </button>
              ))}
            </nav>
          </div>
          <div className="border-t border-neutral-800 pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
            <p className="text-xs text-neutral-600">
              © 2026 SOLIVASI RTBF. Dibuat dengan dukungan UU ITE & UU Pornografi Indonesia.
            </p>
            <p className="text-xs text-neutral-600">
              v1.0.0 — Fase Awal
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
