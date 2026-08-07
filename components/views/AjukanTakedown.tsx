"use client";
import { useState, useRef } from "react";
import { submitReport } from "@/lib/api";
import { useAuth } from "@/components/AuthProvider";
import type { ReportRecord } from "@/lib/api";

const platforms = [
  { id: "instagram", label: "Instagram", icon: "IG" },
  { id: "x",         label: "X / Twitter", icon: "𝕏" },
  { id: "tiktok",    label: "TikTok",      icon: "TT" },
  { id: "facebook",  label: "Facebook",    icon: "FB" },
  { id: "youtube",   label: "YouTube",     icon: "YT" },
  { id: "lainnya",   label: "Lainnya",     icon: "⋯" },
];

const steps = [
  { num: 1, label: "Platform & Target" },
  { num: 2, label: "Identitas Pelapor" },
  { num: 3, label: "Bukti & Kronologi" },
  { num: 4, label: "Konfirmasi" },
];

type SubmittedReport = Pick<ReportRecord, "id" | "evidence_hash" | "status" | "created_at">;

// ─────────────────────────────────────────────────────────────
// Auth Gate — shown when user is not logged in
// ─────────────────────────────────────────────────────────────

function AuthGate({
  onSignInEmail,
  onSignUpEmail,
}: {
  onSignInEmail: (e: string, p: string) => Promise<{ error: Error | null }>;
  onSignUpEmail: (e: string, p: string) => Promise<{ error: Error | null }>;
}) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    const trimmedEmail = email.trim();

    if (!trimmedEmail.toLowerCase().endsWith("@gmail.com")) {
      setErrorMsg("Harap gunakan email @gmail.com yang valid.");
      return;
    }
    if (password.length < 6) {
      setErrorMsg("Password minimal 6 karakter.");
      return;
    }

    setIsSubmitting(true);
    let res;
    if (isLogin) {
      res = await onSignInEmail(trimmedEmail, password);
    } else {
      res = await onSignUpEmail(trimmedEmail, password);
    }
    
    if (res.error) {
      // Provide a clearer message if it's an "Invalid login credentials"
      if (res.error.message.includes("Invalid login credentials")) {
         setErrorMsg("Email belum terdaftar atau password salah. Silakan daftar terlebih dahulu.");
      } else {
         setErrorMsg(res.error.message);
      }
    }
    setIsSubmitting(false);
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full text-center border border-black p-10">
        <div className="w-14 h-14 bg-black rounded-full flex items-center justify-center mx-auto mb-6">
          <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
              d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
          </svg>
        </div>

        <h2 className="text-xl font-black text-black mb-2 tracking-tight">
          {isLogin ? "Masuk" : "Daftar Akun"}
        </h2>
        <p className="text-sm text-neutral-500 leading-relaxed mb-6">
          Untuk mengajukan laporan RTBF, Anda perlu {isLogin ? "masuk" : "mendaftar"} menggunakan email <strong>@gmail.com</strong>.
        </p>

        {errorMsg && (
          <div className="bg-red-50 text-red-600 border border-red-200 text-xs p-3 mb-4 text-left">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-left mb-6">
          <div>
            <label className="block text-xs font-bold text-black mb-1">Email (@gmail.com)</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-neutral-300 focus:border-black px-4 py-3 text-sm outline-none bg-white placeholder:text-neutral-300"
              placeholder="nama@gmail.com"
            />
          </div>
          <div>
            <label className="block text-xs font-bold text-black mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-neutral-300 focus:border-black px-4 py-3 text-sm outline-none bg-white placeholder:text-neutral-300"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-black text-white text-sm font-bold tracking-wide py-3.5 hover:bg-neutral-800 transition-colors disabled:bg-neutral-400"
          >
            {isSubmitting ? "Memproses..." : (isLogin ? "Masuk" : "Daftar")}
          </button>
        </form>

        <div className="text-xs text-neutral-500">
          {isLogin ? "Belum punya akun?" : "Sudah punya akun?"}{" "}
          <button
            type="button"
            onClick={() => { setIsLogin(!isLogin); setErrorMsg(""); }}
            className="text-black font-bold underline hover:text-neutral-600"
          >
            {isLogin ? "Daftar di sini" : "Masuk di sini"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Auth Loading Skeleton
// ─────────────────────────────────────────────────────────────

function AuthLoadingSkeleton() {
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      <div className="animate-pulse space-y-6">
        <div className="h-4 bg-neutral-200 rounded w-32" />
        <div className="h-8 bg-neutral-200 rounded w-56" />
        <div className="flex gap-2 mt-8">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex-1 h-8 bg-neutral-100 rounded" />
          ))}
        </div>
        <div className="space-y-4 mt-8">
          <div className="h-4 bg-neutral-200 rounded w-40" />
          <div className="grid grid-cols-3 gap-2">
            {[...Array(6)].map((_, i) => <div key={i} className="h-12 bg-neutral-100 rounded" />)}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────

export default function AjukanTakedown() {
  const { user, loading, signInWithEmail, signUpWithEmail } = useAuth();

  const [step, setStep]                     = useState(1);
  const [selectedPlatform, setSelectedPlatform] = useState<string | null>(null);
  const [targetUrl, setTargetUrl]           = useState("");
  const [chronology, setChronology]         = useState("");
  const [capacity, setCapacity]             = useState("");
  const [violationType, setViolationType]   = useState("");
  const [evidenceFile, setEvidenceFile]     = useState<File | null>(null);
  const fileInputRef                        = useRef<HTMLInputElement>(null);

  // Reporter identity state
  const [reporterName, setReporterName]     = useState("");
  const [reporterAddress, setReporterAddress] = useState("");
  const [reporterPhone, setReporterPhone]   = useState("");
  const [reporterEmail, setReporterEmail]   = useState("");

  const [isSubmitting, setIsSubmitting]     = useState(false);
  const [submitError, setSubmitError]       = useState<string | null>(null);
  const [submittedReport, setSubmittedReport] = useState<SubmittedReport | null>(null);

  const canProceedStep1 = selectedPlatform && targetUrl.trim().length > 0;
  const canProceedStep2 = reporterName.trim().length > 1 && reporterPhone.trim().length > 5;
  const canProceedStep3 = chronology.trim().length > 20;

  const resetForm = () => {
    setStep(1);
    setSelectedPlatform(null);
    setTargetUrl("");
    setChronology("");
    setCapacity("");
    setViolationType("");
    setEvidenceFile(null);
    setSubmitError(null);
    setSubmittedReport(null);
    setReporterName("");
    setReporterAddress("");
    setReporterPhone("");
    setReporterEmail("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async () => {
    if (!user) { return; }

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const response = await submitReport({
        chronology,
        target_url: targetUrl,
        complainant_capacity: capacity    || undefined,
        violation_type:       violationType || undefined,
        evidence: evidenceFile || null,
        reporter_name:    reporterName    || undefined,
        reporter_address: reporterAddress || undefined,
        reporter_phone:   reporterPhone   || undefined,
        reporter_email:   reporterEmail   || undefined,
      });
      setSubmittedReport(response.report);
    } catch (err: unknown) {
      setSubmitError(err instanceof Error ? err.message : "Terjadi kesalahan. Coba lagi.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ── Show skeleton while auth state resolves ──
  if (loading) return <AuthLoadingSkeleton />;

  // ── Show auth gate if not logged in ──
  if (!user) return <AuthGate onSignInEmail={signInWithEmail} onSignUpEmail={signUpWithEmail} />;

  // ── Success Screen ──
  if (submittedReport) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full text-center border border-black p-10">
          <div className="w-14 h-14 bg-black rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-xl font-black text-black mb-2 tracking-tight">Laporan Dikirim!</h2>
          <p className="text-sm text-neutral-500 mb-1">ID Laporan Anda:</p>
          <div className="bg-neutral-100 border border-neutral-300 px-4 py-2 font-mono text-sm font-bold tracking-widest text-black mb-3 break-all">
            {submittedReport.id}
          </div>

          {submittedReport.evidence_hash && (
            <div className="mb-4 text-left">
              <p className="text-xs text-neutral-400 mb-1">Fingerprint SHA-256 Bukti:</p>
              <div className="bg-neutral-50 border border-neutral-200 px-3 py-2 font-mono text-xs text-neutral-600 break-all">
                {submittedReport.evidence_hash}
              </div>
            </div>
          )}

          <div className="inline-flex items-center gap-2 border border-neutral-300 px-3 py-1.5 mb-6">
            <span className="w-2 h-2 rounded-full bg-neutral-400 animate-pulse" />
            <span className="text-xs font-semibold text-neutral-600">AI sedang memproses laporan...</span>
          </div>

          <p className="text-xs text-neutral-500 leading-relaxed mb-8">
            Lacak status analisis di halaman <strong>Lacak Laporan</strong>. Anda akan diberi tahu ketika surat hukum siap diunduh.
          </p>
          <button onClick={resetForm}
            className="w-full bg-black text-white text-sm font-bold tracking-wide uppercase py-3 hover:bg-neutral-800 transition-colors">
            Ajukan Laporan Baru
          </button>
        </div>
      </div>
    );
  }

  // ── Wizard ──
  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-10">
      {/* Page Title */}
      <div className="mb-2">
        <p className="text-xs font-bold tracking-[0.25em] uppercase text-neutral-400 mb-1">Formulir Pelaporan</p>
        <h1 className="text-2xl font-black text-black tracking-tight">Ajukan Takedown</h1>
      </div>

      {/* Logged-in as banner */}
      <div className="flex items-center gap-2 mb-8 py-2 border-b border-neutral-200">
        <div className="w-5 h-5 bg-black rounded-full flex items-center justify-center flex-shrink-0">
          <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <p className="text-xs text-neutral-500">
          Mengajukan sebagai <span className="font-bold text-black">{user.email}</span>
        </p>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center mb-10">
        {steps.map((s, i) => (
          <div key={s.num} className="flex items-center flex-1 last:flex-none">
            <div className="flex items-center gap-2 flex-shrink-0">
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black transition-all ${
                step > s.num
                  ? "bg-black text-white"
                  : step === s.num
                  ? "bg-black text-white ring-2 ring-black ring-offset-2"
                  : "bg-white text-neutral-400 border border-neutral-300"
              }`}>
                {step > s.num ? (
                  <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                ) : s.num}
              </div>
              <span className={`text-xs font-semibold hidden sm:block ${step === s.num ? "text-black" : "text-neutral-400"}`}>
                {s.label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`flex-1 h-px mx-3 transition-colors ${step > s.num ? "bg-black" : "bg-neutral-200"}`} />
            )}
          </div>
        ))}
      </div>

      {/* ── Step 1 ── */}
      {step === 1 && (
        <div className="space-y-6">
          <div>
            <label className="block text-xs font-black tracking-[0.2em] uppercase text-black mb-3">
              1. Pilih Platform
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {platforms.map((p) => (
                <button key={p.id} onClick={() => setSelectedPlatform(p.id)}
                  className={`border flex items-center gap-3 px-4 py-3 text-left transition-all ${
                    selectedPlatform === p.id
                      ? "border-black bg-black text-white"
                      : "border-neutral-300 hover:border-black text-black"
                  }`}>
                  <span className={`text-xs font-black w-6 text-center ${selectedPlatform === p.id ? "text-white" : "text-neutral-400"}`}>
                    {p.icon}
                  </span>
                  <span className="text-xs font-semibold">{p.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="target-url" className="block text-xs font-black tracking-[0.2em] uppercase text-black mb-2">
              2. URL Target Konten
            </label>
            <div className="flex border border-black overflow-hidden focus-within:ring-2 focus-within:ring-black focus-within:ring-offset-1">
              <span className="bg-neutral-100 border-r border-black px-3 flex items-center text-xs text-neutral-500 font-mono">URL</span>
              <input id="target-url" type="url" value={targetUrl} onChange={(e) => setTargetUrl(e.target.value)}
                placeholder="https://platform.com/konten/..."
                className="flex-1 px-4 py-3 text-sm outline-none bg-white placeholder:text-neutral-300" />
            </div>
            <p className="text-xs text-neutral-400 mt-1.5">Tempel URL lengkap konten yang ingin dihapus.</p>
          </div>

          <div>
            <label className="block text-xs font-black tracking-[0.2em] uppercase text-black mb-2">3. Jenis Pelanggaran</label>
            <select value={violationType} onChange={(e) => setViolationType(e.target.value)}
              className="w-full border border-neutral-300 focus:border-black px-4 py-3 text-sm outline-none bg-white">
              <option value="">— Pilih kategori —</option>
              <option>Konten Intim Non-Konsensual (NCII)</option>
              <option>Pornografi / Konten Dewasa Ilegal</option>
              <option>Pelecehan & Cyberbullying</option>
              <option>Pelanggaran Privasi / Doxing</option>
              <option>Lainnya</option>
            </select>
          </div>

          <button onClick={() => setStep(2)} disabled={!canProceedStep1}
            className="w-full bg-black text-white text-sm font-bold tracking-widest uppercase py-3.5 hover:bg-neutral-800 disabled:bg-neutral-200 disabled:text-neutral-400 disabled:cursor-not-allowed transition-colors">
            Lanjut →
          </button>
        </div>
      )}

      {/* ── Step 2: Identitas Pelapor ── */}
      {step === 2 && (
        <div className="space-y-5">
          <div>
            <label className="block text-xs font-black tracking-[0.2em] uppercase text-black mb-2">Nama Lengkap <span className="text-red-500">*</span></label>
            <input type="text" value={reporterName} onChange={(e) => setReporterName(e.target.value)}
              placeholder="Nama sesuai KTP"
              className="w-full border border-neutral-300 focus:border-black px-4 py-3 text-sm outline-none bg-white placeholder:text-neutral-300" />
          </div>

          <div>
            <label className="block text-xs font-black tracking-[0.2em] uppercase text-black mb-2">Alamat Domisili / KTP</label>
            <textarea value={reporterAddress} onChange={(e) => setReporterAddress(e.target.value)} rows={2}
              placeholder="Jl. Contoh No. 1, Kota, Provinsi"
              className="w-full border border-neutral-300 focus:border-black px-4 py-3 text-sm outline-none resize-none bg-white placeholder:text-neutral-300" />
          </div>

          <div>
            <label className="block text-xs font-black tracking-[0.2em] uppercase text-black mb-2">No. Telepon / WhatsApp <span className="text-red-500">*</span></label>
            <input type="tel" value={reporterPhone} onChange={(e) => setReporterPhone(e.target.value)}
              placeholder="08xxxxxxxxxx"
              className="w-full border border-neutral-300 focus:border-black px-4 py-3 text-sm outline-none bg-white placeholder:text-neutral-300" />
          </div>

          <div>
            <label className="block text-xs font-black tracking-[0.2em] uppercase text-black mb-2">Email Resmi Pelapor</label>
            <input type="email" value={reporterEmail} onChange={(e) => setReporterEmail(e.target.value)}
              placeholder="nama@email.com"
              className="w-full border border-neutral-300 focus:border-black px-4 py-3 text-sm outline-none bg-white placeholder:text-neutral-300" />
          </div>

          <p className="text-xs text-neutral-400">Kolom bertanda <span className="text-red-500 font-bold">*</span> wajib diisi. Data ini akan disertakan dalam surat permohonan resmi.</p>

          <div className="flex gap-3 pt-2">
            <button onClick={() => setStep(1)}
              className="flex-1 border border-black text-black text-sm font-bold tracking-wide uppercase py-3.5 hover:bg-neutral-50 transition-colors">
              ← Kembali
            </button>
            <button onClick={() => setStep(3)} disabled={!canProceedStep2}
              className="flex-1 bg-black text-white text-sm font-bold tracking-widest uppercase py-3.5 hover:bg-neutral-800 disabled:bg-neutral-200 disabled:text-neutral-400 disabled:cursor-not-allowed transition-colors">
              Lanjut →
            </button>
          </div>
        </div>
      )}

      {/* ── Step 3: Bukti & Kronologi ── */}
      {step === 3 && (
        <div className="space-y-6">
          <div>
            <label className="block text-xs font-black tracking-[0.2em] uppercase text-black mb-2">Kronologi Kejadian</label>
            <textarea value={chronology} onChange={(e) => setChronology(e.target.value)} rows={6}
              placeholder="Jelaskan secara rinci kapan dan bagaimana konten tersebar, konteks kejadian, dan dampak yang dialami..."
              className="w-full border border-neutral-300 focus:border-black px-4 py-3 text-sm outline-none resize-none bg-white placeholder:text-neutral-300 leading-relaxed" />
            <div className="flex justify-between mt-1">
              <p className="text-xs text-neutral-400">Minimum 20 karakter.</p>
              <span className={`text-xs font-mono ${chronology.length < 20 ? "text-neutral-400" : "text-black"}`}>
                {chronology.length} kar
              </span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-black tracking-[0.2em] uppercase text-black mb-2">Kapasitas Pelapor</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {["Korban Langsung", "Kuasa Hukum", "Pihak Keluarga"].map((c) => (
                <button key={c} onClick={() => setCapacity(c)}
                  className={`border py-2.5 px-3 text-xs font-semibold transition-all ${
                    capacity === c ? "border-black bg-black text-white" : "border-neutral-300 hover:border-black"
                  }`}>
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-black tracking-[0.2em] uppercase text-black mb-2">
              Unggah Bukti <span className="font-normal text-neutral-400">(Opsional)</span>
            </label>
            <label className={`flex flex-col items-center justify-center border-2 border-dashed py-8 cursor-pointer transition-colors ${
              evidenceFile ? "border-black bg-neutral-50" : "border-neutral-300 hover:border-black"
            }`}>
              <input ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden"
                onChange={(e) => setEvidenceFile(e.target.files?.[0] ?? null)} />
              {evidenceFile ? (
                <>
                  <div className="w-8 h-8 bg-black rounded-full flex items-center justify-center mb-2">
                    <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <p className="text-xs font-bold text-black">{evidenceFile.name}</p>
                  <p className="text-xs text-neutral-400 mt-0.5">{(evidenceFile.size / 1024 / 1024).toFixed(2)} MB</p>
                  <button onClick={(e) => {
                    e.preventDefault();
                    setEvidenceFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }} className="mt-2 text-xs text-neutral-400 hover:text-black underline">
                    Hapus
                  </button>
                </>
              ) : (
                <>
                  <svg className="w-8 h-8 text-neutral-300 mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                  <p className="text-xs font-semibold text-neutral-500">Klik untuk unggah bukti</p>
                  <p className="text-xs text-neutral-400 mt-1">JPEG, PNG, WEBP &mdash; Maks. 10MB</p>
                </>
              )}
            </label>
          </div>

          <div className="flex gap-3 pt-2">
            <button onClick={() => setStep(2)}
              className="flex-1 border border-black text-black text-sm font-bold tracking-wide uppercase py-3.5 hover:bg-neutral-50 transition-colors">
              ← Kembali
            </button>
            <button onClick={() => setStep(4)} disabled={!canProceedStep3}
              className="flex-1 bg-black text-white text-sm font-bold tracking-widest uppercase py-3.5 hover:bg-neutral-800 disabled:bg-neutral-200 disabled:text-neutral-400 disabled:cursor-not-allowed transition-colors">
              Lanjut →
            </button>
          </div>
        </div>
      )}

      {/* ── Step 4: Konfirmasi ── */}
      {step === 4 && (
        <div className="space-y-5">
          <div className="border border-black p-5 space-y-4">
            <h3 className="text-xs font-black tracking-[0.2em] uppercase text-neutral-500 mb-4">Ringkasan Laporan</h3>
            {[
              { label: "Platform",           value: platforms.find((p) => p.id === selectedPlatform)?.label || "-" },
              { label: "URL Target",         value: targetUrl || "-" },
              { label: "Jenis Pelanggaran",  value: violationType || "-" },
              { label: "Kapasitas Pelapor",  value: capacity || "Tidak dipilih" },
              { label: "File Bukti",         value: evidenceFile ? `${evidenceFile.name} (${(evidenceFile.size / 1024 / 1024).toFixed(2)} MB)` : "Tidak ada" },
            ].map((item) => (
              <div key={item.label} className="flex gap-4">
                <span className="text-xs text-neutral-400 w-36 flex-shrink-0">{item.label}</span>
                <span className="text-xs font-semibold text-black break-all flex-1">{item.value}</span>
              </div>
            ))}
            <div className="border-t border-neutral-200 pt-4">
              <span className="text-xs text-neutral-400 block mb-1">Kronologi</span>
              <p className="text-xs text-black leading-relaxed line-clamp-4">{chronology}</p>
            </div>
            {/* Reporter identity summary */}
            <div className="border-t border-neutral-200 pt-4 space-y-1.5">
              <span className="text-xs font-black tracking-[0.15em] uppercase text-neutral-400 block mb-2">Identitas Pelapor</span>
              {[
                { label: "Nama",    value: reporterName    || "-" },
                { label: "Alamat",  value: reporterAddress || "-" },
                { label: "Telepon", value: reporterPhone   || "-" },
                { label: "Email",   value: reporterEmail   || "-" },
              ].map((item) => (
                <div key={item.label} className="flex gap-4">
                  <span className="text-xs text-neutral-400 w-16 flex-shrink-0">{item.label}</span>
                  <span className="text-xs font-semibold text-black break-all flex-1">{item.value}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-neutral-50 border border-neutral-200 p-4">
            <p className="text-xs text-neutral-500 leading-relaxed">
              Dengan mengklik <strong>Kirim Laporan</strong>, Anda menyatakan bahwa seluruh informasi benar dan Anda memiliki hak mengajukan laporan ini sesuai UU ITE Indonesia.
            </p>
          </div>

          {submitError && (
            <div className="border border-black bg-black text-white p-4 flex items-start gap-3">
              <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div>
                <p className="text-xs font-bold mb-0.5">Gagal mengirim laporan</p>
                <p className="text-xs text-neutral-300">{submitError}</p>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-1">
            <button onClick={() => setStep(3)} disabled={isSubmitting}
              className="flex-1 border border-black text-black text-sm font-bold tracking-wide uppercase py-3.5 hover:bg-neutral-50 disabled:opacity-50 transition-colors">
              ← Kembali
            </button>
            <button onClick={handleSubmit} disabled={isSubmitting}
              className="flex-1 bg-black text-white text-sm font-bold tracking-widest uppercase py-3.5 hover:bg-neutral-800 disabled:bg-neutral-500 transition-colors flex items-center justify-center gap-2">
              {isSubmitting ? (
                <>
                  <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Mengirim...
                </>
              ) : "Kirim Laporan ✓"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
