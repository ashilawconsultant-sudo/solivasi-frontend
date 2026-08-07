"use client";
import { useState } from "react";
import type { View } from "@/app/page";

interface HeaderProps {
  activeView: View;
  setActiveView: (v: View) => void;
}

const navLinks: { label: string; view: View }[] = [
  { label: "Beranda", view: "beranda" },
  { label: "Ajukan Takedown", view: "ajukan" },
  { label: "Lacak Laporan", view: "lacak" },
];

export default function Header({ activeView, setActiveView }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNav = (view: View) => {
    setActiveView(view);
    setMenuOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-md border-b border-neutral-100 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">

          {/* Brand */}
          <button onClick={() => handleNav("beranda")} className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-rose-500 rounded-xl flex items-center justify-center shadow-sm shadow-rose-200">
              <span className="text-white text-xs font-black tracking-tight">SR</span>
            </div>
            <span className="text-sm font-black tracking-widest uppercase text-neutral-900 hidden sm:block">
              SOLIVASI RTBF
            </span>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <button key={link.view} onClick={() => handleNav(link.view)}
                className={`px-4 py-2 text-sm font-semibold rounded-lg transition-all ${
                  activeView === link.view
                    ? "bg-rose-50 text-rose-600"
                    : "text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50"
                }`}>
                {link.label}
              </button>
            ))}
          </nav>

          {/* Right Actions — Desktop */}
          <div className="hidden md:flex items-center gap-3">
            <button
              onClick={() => handleNav("lacak")}
              className="text-sm font-medium text-neutral-500 hover:text-neutral-900 transition-colors border border-neutral-200 hover:border-neutral-300 px-3 py-1.5 rounded-lg"
            >
              Lacak Laporan
            </button>
            <button
              onClick={() => handleNav("ajukan")}
              className="bg-rose-500 text-white text-sm font-bold tracking-wide px-4 py-2 rounded-xl hover:bg-rose-600 shadow-sm shadow-rose-200 transition-all"
            >
              Ajukan Laporan
            </button>
          </div>

          {/* Mobile Hamburger */}
          <button onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden w-9 h-9 flex flex-col items-center justify-center gap-1.5 rounded-lg hover:bg-neutral-100 transition-colors"
            aria-label="Toggle menu">
            <span className={`block w-5 h-0.5 bg-neutral-700 transition-all duration-300 ${menuOpen ? "rotate-45 translate-y-2" : ""}`} />
            <span className={`block w-5 h-0.5 bg-neutral-700 transition-all duration-300 ${menuOpen ? "opacity-0" : ""}`} />
            <span className={`block w-5 h-0.5 bg-neutral-700 transition-all duration-300 ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`} />
          </button>
        </div>
      </header>

      {/* Mobile Overlay */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 bg-black/20 backdrop-blur-sm md:hidden" onClick={() => setMenuOpen(false)} />
      )}

      {/* Mobile Slide Drawer */}
      <div className={`fixed top-16 left-0 right-0 z-40 bg-white border-b border-neutral-100 shadow-lg md:hidden transition-all duration-300 ${
        menuOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2 pointer-events-none"
      }`}>
        <nav className="flex flex-col p-3 gap-1">
          {navLinks.map((link) => (
            <button key={link.view} onClick={() => handleNav(link.view)}
              className={`text-left px-4 py-3 text-sm font-semibold rounded-xl transition-colors ${
                activeView === link.view
                  ? "bg-rose-50 text-rose-600"
                  : "text-neutral-700 hover:bg-neutral-50"
              }`}>
              {link.label}
            </button>
          ))}

          <div className="pt-2 mt-2 border-t border-neutral-100 space-y-2 px-1">
            <button
              onClick={() => handleNav("ajukan")}
              className="w-full bg-rose-500 text-white text-sm font-bold tracking-wide px-4 py-3 rounded-xl hover:bg-rose-600 shadow-sm shadow-rose-200 transition-all text-center"
            >
              Ajukan Laporan Sekarang
            </button>
            <button className="w-full text-center text-sm font-medium text-neutral-400 hover:text-neutral-700 transition-colors py-2">
              Bantuan
            </button>
          </div>
        </nav>
      </div>
    </>
  );
}
