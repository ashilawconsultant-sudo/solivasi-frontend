"use client";
import { useState } from "react";
import type { View } from "@/app/page";
import { useAuth } from "@/components/AuthProvider";

interface HeaderProps {
  activeView: View;
  setActiveView: (v: View) => void;
}

const navLinks: { label: string; view: View }[] = [
  { label: "Beranda / Edukasi", view: "beranda" },
  { label: "Ajukan Takedown", view: "ajukan" },
  { label: "Lacak Laporan", view: "lacak" },
];

export default function Header({ activeView, setActiveView }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const { user, loading, signInWithGoogle, signOut } = useAuth();

  const handleNav = (view: View) => {
    setActiveView(view);
    setMenuOpen(false);
    setProfileOpen(false);
  };

  const initials = user?.user_metadata?.full_name
    ? (user.user_metadata.full_name as string)
        .split(" ")
        .map((n: string) => n[0])
        .slice(0, 2)
        .join("")
        .toUpperCase()
    : user?.email?.[0]?.toUpperCase() ?? "?";

  return (
    <>
      <header className="sticky top-0 z-50 bg-white border-b border-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">

          {/* Brand */}
          <button onClick={() => handleNav("beranda")} className="flex items-center gap-2">
            <div className="w-7 h-7 bg-black rounded-sm flex items-center justify-center">
              <span className="text-white text-xs font-black tracking-tight">SR</span>
            </div>
            <span className="text-sm font-black tracking-widest uppercase text-black">
              SOLIVASI RTBF
            </span>
          </button>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-0">
            {navLinks.map((link) => (
              <button key={link.view} onClick={() => handleNav(link.view)}
                className={`px-4 py-1.5 text-xs font-semibold tracking-wide uppercase transition-all border-b-2 ${
                  activeView === link.view
                    ? "border-black text-black"
                    : "border-transparent text-neutral-500 hover:text-black hover:border-neutral-300"
                }`}>
                {link.label}
              </button>
            ))}
          </nav>

          {/* Right Icons — Desktop */}
          <div className="hidden md:flex items-center gap-3">
            {/* Notifications bell */}
            <button className="relative w-8 h-8 flex items-center justify-center rounded-full hover:bg-neutral-100 transition-colors">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
              {user && <span className="absolute top-1 right-1 w-1.5 h-1.5 bg-black rounded-full" />}
            </button>

            {/* Help */}
            <button className="text-xs font-medium tracking-wide text-neutral-500 hover:text-black transition-colors border border-neutral-300 hover:border-black px-3 py-1 rounded-sm">
              Bantuan
            </button>

            {/* Profile / Auth */}
            {loading ? (
              <div className="w-8 h-8 rounded-full bg-neutral-200 animate-pulse" />
            ) : user ? (
              /* Logged-in avatar with dropdown */
              <div className="relative">
                <button onClick={() => setProfileOpen(!profileOpen)}
                  className="w-8 h-8 bg-black rounded-full flex items-center justify-center hover:bg-neutral-800 transition-colors"
                  aria-label="Profil pengguna">
                  {user.user_metadata?.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.user_metadata.avatar_url as string}
                      alt="avatar" className="w-8 h-8 rounded-full object-cover" />
                  ) : (
                    <span className="text-white text-xs font-bold">{initials}</span>
                  )}
                </button>

                {profileOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setProfileOpen(false)} />
                    <div className="absolute right-0 top-10 z-20 bg-white border border-black min-w-48 shadow-lg">
                      <div className="px-4 py-3 border-b border-neutral-100">
                        <p className="text-xs font-bold text-black truncate">
                          {(user.user_metadata?.full_name as string) || "Pengguna"}
                        </p>
                        <p className="text-xs text-neutral-400 truncate">{user.email}</p>
                      </div>
                      <button onClick={() => { handleNav("lacak"); }}
                        className="w-full text-left px-4 py-2.5 text-xs font-semibold hover:bg-neutral-50 transition-colors">
                        Laporan Saya
                      </button>
                      <button className="w-full text-left px-4 py-2.5 text-xs font-semibold hover:bg-neutral-50 transition-colors">
                        Pengaturan
                      </button>
                      <div className="border-t border-neutral-100" />
                      <button onClick={() => { signOut(); setProfileOpen(false); }}
                        className="w-full text-left px-4 py-2.5 text-xs font-semibold text-neutral-500 hover:bg-neutral-50 hover:text-black transition-colors">
                        Keluar
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              /* Logged-out: sign-in button */
              <button onClick={signInWithGoogle}
                className="flex items-center gap-2 bg-black text-white text-xs font-bold tracking-wide px-3 py-1.5 hover:bg-neutral-800 transition-colors">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Masuk dengan Google
              </button>
            )}
          </div>

          {/* Mobile Hamburger */}
          <button onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden w-8 h-8 flex flex-col items-center justify-center gap-1.5"
            aria-label="Toggle menu">
            <span className={`block w-5 h-0.5 bg-black transition-all duration-300 ${menuOpen ? "rotate-45 translate-y-2" : ""}`} />
            <span className={`block w-5 h-0.5 bg-black transition-all duration-300 ${menuOpen ? "opacity-0" : ""}`} />
            <span className={`block w-5 h-0.5 bg-black transition-all duration-300 ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`} />
          </button>
        </div>
      </header>

      {/* Mobile Overlay */}
      {menuOpen && (
        <div className="fixed inset-0 z-40 bg-black/20 md:hidden" onClick={() => setMenuOpen(false)} />
      )}

      {/* Mobile Slide Drawer */}
      <div className={`fixed top-14 left-0 right-0 z-40 bg-white border-b border-black md:hidden transition-all duration-300 ${
        menuOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-2 pointer-events-none"
      }`}>
        <nav className="flex flex-col divide-y divide-neutral-100">
          {navLinks.map((link) => (
            <button key={link.view} onClick={() => handleNav(link.view)}
              className={`text-left px-5 py-4 text-sm font-semibold tracking-wide uppercase transition-colors ${
                activeView === link.view ? "bg-black text-white" : "text-black hover:bg-neutral-50"
              }`}>
              {link.label}
            </button>
          ))}

          {/* Auth section in mobile drawer */}
          <div className="px-5 py-4 space-y-3">
            {loading ? (
              <div className="h-9 bg-neutral-200 animate-pulse rounded" />
            ) : user ? (
              <>
                <div className="flex items-center gap-3">
                  {user.user_metadata?.avatar_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={user.user_metadata.avatar_url as string}
                      alt="avatar" className="w-8 h-8 rounded-full object-cover border border-black" />
                  ) : (
                    <div className="w-8 h-8 bg-black rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">{initials}</span>
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-black truncate">
                      {(user.user_metadata?.full_name as string) || "Pengguna"}
                    </p>
                    <p className="text-xs text-neutral-400 truncate">{user.email}</p>
                  </div>
                </div>
                <button onClick={() => { signOut(); setMenuOpen(false); }}
                  className="w-full text-center text-xs font-bold border border-black px-3 py-2 hover:bg-neutral-50 transition-colors">
                  Keluar
                </button>
              </>
            ) : (
              <button onClick={() => { signInWithGoogle(); setMenuOpen(false); }}
                className="w-full flex items-center justify-center gap-2 bg-black text-white text-xs font-bold tracking-wide px-4 py-3 hover:bg-neutral-800 transition-colors">
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Masuk dengan Google
              </button>
            )}
            <button className="w-full text-center text-xs font-medium text-neutral-500 hover:text-black transition-colors py-1">
              Bantuan
            </button>
          </div>
        </nav>
      </div>
    </>
  );
}
