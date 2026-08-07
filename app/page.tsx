"use client";
import { useState } from "react";
import Header from "@/components/Header";
import Beranda from "@/components/views/Beranda";
import AjukanTakedown from "@/components/views/AjukanTakedown";
import LacakLaporan from "@/components/views/LacakLaporan";

export type View = "beranda" | "ajukan" | "lacak";

export default function Home() {
  const [activeView, setActiveView] = useState<View>("beranda");

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header activeView={activeView} setActiveView={setActiveView} />
      <main className="flex-1">
        {activeView === "beranda" && <Beranda setActiveView={setActiveView} />}
        {activeView === "ajukan" && <AjukanTakedown />}
        {activeView === "lacak" && <LacakLaporan />}
      </main>
    </div>
  );
}
