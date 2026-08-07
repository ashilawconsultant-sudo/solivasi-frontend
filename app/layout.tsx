import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/components/AuthProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SOLIVASI RTBF — Platform Pelaporan Hak Untuk Dilupakan",
  description:
    "Platform aman untuk mengajukan takedown konten ilegal dan perlindungan privasi digital berdasarkan UU ITE Indonesia.",
  keywords: ["RTBF", "takedown", "privasi digital", "UU ITE", "NCII", "Indonesia"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className={inter.variable}>
      <body className="bg-white text-black antialiased">
        {/*
          AuthProvider is a client component that:
          1. Calls supabase.auth.getSession() on mount to rehydrate existing sessions
          2. Subscribes to onAuthStateChange for all future auth events
          3. Persists/clears the access_token in localStorage automatically
          4. Exposes { session, user, loading, signInWithGoogle, signOut } via useAuth()
        */}
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
