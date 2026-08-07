"use client";
import { useState, useEffect, useCallback } from "react";
import { fetchMyReports, downloadReportPDF, downloadTargetPDF, dispatchReport } from "@/lib/api";
import type { ReportRecord } from "@/lib/api";

// ─────────────────────────────────────────────────────────────
// Constants & Config
// ─────────────────────────────────────────────────────────────

const PIPELINE_STAGES = [
  { id: 1, label: "Diterima" },
  { id: 2, label: "Analisis AI" },
  { id: 3, label: "Draf Hukum" },
  { id: 4, label: "Selesai" },
];

// ─────────────────────────────────────────────────────────────
// Status → Stage + Visual Config
// ─────────────────────────────────────────────────────────────

interface StageInfo {
  stage: number;
  /** Color of the active stage dot */
  dotClass: string;
  /** Whether to animate (pulse) the active dot */
  animate: boolean;
}

function statusToStageInfo(status: ReportRecord["status"]): StageInfo {
  switch (status) {
    case "processing":
      return { stage: 2, dotClass: "bg-black", animate: true };
    case "pending_retry":
      // Stuck between analysis — amber-like neutral, not fully complete
      return { stage: 2, dotClass: "bg-neutral-400", animate: false };
    case "failed":
      return { stage: 2, dotClass: "bg-neutral-300", animate: false };
    case "completed":
      return { stage: 4, dotClass: "bg-black", animate: false };
    default:
      return { stage: 1, dotClass: "bg-neutral-300", animate: false };
  }
}

const statusConfig: Record<ReportRecord["status"], { label: string; className: string }> = {
  completed:     { label: "Selesai",         className: "bg-black text-white" },
  processing:    { label: "Diproses",        className: "bg-neutral-200 text-black" },
  pending_retry: { label: "Menunggu Retry",  className: "border border-neutral-500 text-neutral-600" },
  failed:        { label: "Gagal",           className: "bg-neutral-100 text-neutral-500 border border-neutral-300" },
};

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("id-ID", {
    day: "numeric", month: "short", year: "numeric",
  });
}

function shortId(id: string): string {
  return `#RTBF-${id.slice(0, 8).toUpperCase()}`;
}

// ─────────────────────────────────────────────────────────────
// Skeleton Card
// ─────────────────────────────────────────────────────────────

function SkeletonCard() {
  return (
    <div className="border border-neutral-200 p-4 sm:p-5 animate-pulse">
      <div className="flex justify-between mb-3">
        <div className="space-y-1.5">
          <div className="h-4 bg-neutral-200 rounded w-32" />
          <div className="h-3 bg-neutral-100 rounded w-24" />
        </div>
        <div className="h-6 bg-neutral-200 rounded w-20" />
      </div>
      <div className="h-3 bg-neutral-100 rounded w-full mb-4" />
      <div className="flex items-center gap-2">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="flex items-center flex-1 last:flex-none">
            <div className="w-5 h-5 rounded-full bg-neutral-200 flex-shrink-0" />
            {i < 3 && <div className="flex-1 h-px bg-neutral-100 mx-1" />}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Legal Draft Modal
// ─────────────────────────────────────────────────────────────

// Dispatch log entry type
type DispatchLogEntry = { success: boolean; recipient: string; sentAt: string; error?: string };
type DispatchLogs = Partial<Record<"platform" | "komdigi" | "kepolisian", DispatchLogEntry>>;

function DispatchStatusBadge({ log }: { log?: DispatchLogEntry }) {
  if (!log) return <span className="text-xs text-neutral-400">Belum dikirim</span>;
  return log.success ? (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-black">
      <span className="w-1.5 h-1.5 rounded-full bg-black inline-block" />
      Terkirim
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-500">
      <span className="w-1.5 h-1.5 rounded-full bg-neutral-400 inline-block" />
      Gagal
    </span>
  );
}

function LegalDraftModal({
  report: initialReport,
  onClose,
  onReportUpdate,
}: {
  report: ReportRecord;
  onClose: () => void;
  onReportUpdate: (updated: ReportRecord) => void;
}) {
  const [report, setReport] = useState<ReportRecord>(initialReport);
  const aiData = report.extracted_ai_data;
  const drafts = aiData?.drafts;
  const dispatchLogs = aiData?.dispatch_logs as DispatchLogs | undefined;

  const [activeTab, setActiveTab] = useState<"platform" | "komdigi" | "kepolisian">("platform");
  const [downloading, setDownloading] = useState(false);
  const [dispatching, setDispatching] = useState(false);
  const [dlError, setDlError] = useState<string | null>(null);
  const [dispatchError, setDispatchError] = useState<string | null>(null);
  const [dispatchSuccess, setDispatchSuccess] = useState<string | null>(null);

  const activeDraft = drafts?.[activeTab] || aiData?.legal_draft || "";

  const TAB_LABELS: Record<typeof activeTab, string> = {
    platform: "Surat ke Platform / PSE",
    komdigi: "Surat ke Kemenkomdigi",
    kepolisian: "Surat ke Kepolisian",
  };

  const handleDownloadTarget = async () => {
    setDownloading(true);
    setDlError(null);
    try {
      if (drafts) {
        await downloadTargetPDF(report.id, activeTab);
      } else {
        await downloadReportPDF(report.id);
      }
    } catch (err) {
      setDlError(err instanceof Error ? err.message : "Gagal mengunduh PDF.");
    } finally {
      setDownloading(false);
    }
  };

  const handleDispatch = async () => {
    setDispatching(true);
    setDispatchError(null);
    setDispatchSuccess(null);
    try {
      const result = await dispatchReport(report.id);
      // Merge updated dispatch_logs back into local report state
      const updatedReport: ReportRecord = {
        ...report,
        extracted_ai_data: {
          ...aiData,
          dispatch_logs: result.dispatch_logs,
          dispatched_at: new Date().toISOString(),
        },
      };
      setReport(updatedReport);
      onReportUpdate(updatedReport);
      setDispatchSuccess("Email berhasil dikirim ke semua instansi tujuan.");
    } catch (err) {
      setDispatchError(err instanceof Error ? err.message : "Gagal mengirim email.");
    } finally {
      setDispatching(false);
    }
  };

  // Close on Escape key
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Panel */}
      <div className="relative z-10 bg-white w-full sm:max-w-2xl sm:mx-4 max-h-[92vh] flex flex-col border border-black">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-black flex-shrink-0">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] uppercase text-neutral-400 mb-0.5">Surat Hukum</p>
            <h2 className="text-sm font-black text-black">{shortId(report.id)}</h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadTarget}
              disabled={downloading}
              className="flex items-center gap-1.5 border border-black text-black text-xs font-bold tracking-wide px-3 py-2 hover:bg-black hover:text-white disabled:opacity-50 transition-colors"
            >
              {downloading ? (
                <>
                  <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                  Mengunduh...
                </>
              ) : (
                <>
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                  Unduh PDF
                </>
              )}
            </button>
            <button onClick={onClose}
              className="w-8 h-8 flex items-center justify-center border border-neutral-300 hover:border-black transition-colors text-neutral-500 hover:text-black text-lg leading-none">
              ✕
            </button>
          </div>
        </div>

        {/* Tabs for multi-target drafts */}
        {drafts && (
          <div className="flex border-b border-neutral-200 flex-shrink-0">
            {(["platform", "komdigi", "kepolisian"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 text-[10px] font-bold tracking-wide uppercase py-2.5 transition-colors border-r last:border-r-0 border-neutral-200 ${
                  activeTab === tab
                    ? "bg-black text-white"
                    : "text-neutral-500 hover:text-black hover:bg-neutral-50"
                }`}
              >
                {tab === "platform" ? "Platform" : tab === "komdigi" ? "Komdigi" : "Kepolisian"}
              </button>
            ))}
          </div>
        )}

        {/* Error banners */}
        {dlError && (
          <div className="px-5 py-2 bg-black text-white text-xs flex items-center gap-2 flex-shrink-0">
            <span>⚠</span><span>{dlError}</span>
          </div>
        )}
        {dispatchError && (
          <div className="px-5 py-2 bg-black text-white text-xs flex items-center gap-2 flex-shrink-0">
            <span>⚠</span><span>{dispatchError}</span>
          </div>
        )}
        {dispatchSuccess && (
          <div className="px-5 py-2 bg-neutral-900 text-white text-xs flex items-center gap-2 flex-shrink-0">
            <span>✓</span><span>{dispatchSuccess}</span>
          </div>
        )}

        {/* Draft current tab label */}
        {drafts && (
          <div className="px-5 pt-4 pb-1 flex-shrink-0">
            <p className="text-xs font-bold tracking-[0.15em] uppercase text-neutral-400">{TAB_LABELS[activeTab]}</p>
          </div>
        )}

        {/* Scrollable Draft Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {activeDraft ? (
            <pre className="text-xs text-black leading-relaxed whitespace-pre-wrap font-mono">
              {activeDraft}
            </pre>
          ) : (
            <p className="text-sm text-neutral-400 text-center py-8">Surat hukum belum tersedia.</p>
          )}
        </div>

        {/* Dispatch Panel */}
        <div className="px-5 py-4 border-t border-black bg-neutral-50 flex-shrink-0 space-y-3">
          {/* Dispatch status log */}
          {dispatchLogs && (
            <div className="space-y-1.5">
              <p className="text-[10px] font-bold tracking-[0.2em] uppercase text-neutral-400">Status Pengiriman Email</p>
              {(["platform", "komdigi", "kepolisian"] as const).map((target) => {
                const log = dispatchLogs[target];
                return (
                  <div key={target} className="flex items-center justify-between">
                    <span className="text-xs text-neutral-500 capitalize">
                      {target === "platform" ? "Platform / PSE" : target === "komdigi" ? "Kemenkomdigi" : "Kepolisian"}
                    </span>
                    <div className="flex items-center gap-2">
                      {log?.recipient && (
                        <span className="text-[10px] font-mono text-neutral-400 hidden sm:inline">{log.recipient}</span>
                      )}
                      <DispatchStatusBadge log={log} />
                    </div>
                  </div>
                );
              })}
              {aiData?.dispatched_at && (
                <p className="text-[10px] text-neutral-400 pt-1">
                  Dikirim pada {new Date(aiData.dispatched_at).toLocaleString("id-ID")}
                </p>
              )}
            </div>
          )}

          {/* Dispatch action button */}
          <button
            onClick={handleDispatch}
            disabled={dispatching || report.status !== "completed"}
            className="w-full bg-black text-white text-xs font-bold tracking-widest uppercase py-3 hover:bg-neutral-800 disabled:bg-neutral-300 disabled:text-neutral-500 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
          >
            {dispatching ? (
              <>
                <svg className="w-3.5 h-3.5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                </svg>
                Mengirim ke semua instansi...
              </>
            ) : (
              <>
                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                Kirim Otomatis ke Semua Instansi
              </>
            )}
          </button>

          <p className="text-[10px] text-neutral-400">
            Mengirim surat ke Platform / PSE, Kemenkomdigi, dan Subdit Siber Polri secara otomatis dengan lampiran PDF.
          </p>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Pipeline Progress Bar
// ─────────────────────────────────────────────────────────────

function PipelineProgress({ status }: { status: ReportRecord["status"] }) {
  const { stage, dotClass, animate } = statusToStageInfo(status);

  return (
    <div className="flex items-center gap-0 mb-1">
      {PIPELINE_STAGES.map((s, i) => {
        const isDone    = stage > s.id;
        const isActive  = stage === s.id;
        const showCheck = isDone;

        return (
          <div key={s.id} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center flex-shrink-0">
              <div className={`w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                showCheck
                  ? "bg-black"
                  : isActive
                  ? `${dotClass} ${animate ? "ring-2 ring-black ring-offset-1" : ""}`
                  : "bg-white border border-neutral-300"
              }`}>
                {showCheck ? (
                  <svg className="w-2.5 h-2.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                ) : isActive && animate ? (
                  <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                ) : isActive ? (
                  <span className="w-1.5 h-1.5 rounded-full bg-neutral-500" />
                ) : null}
              </div>
              <span className={`text-[10px] font-semibold mt-1 whitespace-nowrap hidden sm:block ${
                isDone || isActive ? "text-black" : "text-neutral-400"
              }`}>
                {s.label}
              </span>
            </div>
            {i < PIPELINE_STAGES.length - 1 && (
              <div className={`flex-1 h-px mx-1 sm:mx-2 sm:-mt-4 transition-colors ${isDone ? "bg-black" : "bg-neutral-200"}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────
// Main Component
// ─────────────────────────────────────────────────────────────

export default function LacakLaporan() {
  const [reports, setReports]       = useState<ReportRecord[]>([]);
  const [isLoading, setIsLoading]   = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [modalReport, setModalReport]   = useState<ReportRecord | null>(null);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  // ── Data loading ──
  const loadReports = useCallback(async (showRefreshSpinner = false) => {
    if (showRefreshSpinner) setIsRefreshing(true);
    else setIsLoading(true);
    setFetchError(null);

    try {
      const data = await fetchMyReports();
      setReports(data);
    } catch (err: unknown) {
      setFetchError(err instanceof Error ? err.message : "Gagal memuat data laporan.");
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, []);

  useEffect(() => { loadReports(); }, [loadReports]);

  // Auto-refresh every 15s while reports are processing
  useEffect(() => {
    const hasLive = reports.some((r) => r.status === "processing" || r.status === "pending_retry");
    if (!hasLive) return;
    const interval = setInterval(() => loadReports(true), 15000);
    return () => clearInterval(interval);
  }, [reports, loadReports]);

  // ── PDF Download ──
  const handleDownload = async (report: ReportRecord) => {
    setDownloadingId(report.id);
    setDownloadError(null);
    try {
      await downloadReportPDF(report.id);
    } catch (err) {
      setDownloadError(err instanceof Error ? err.message : "Gagal mengunduh.");
    } finally {
      setDownloadingId(null);
    }
  };

  // ── Filtering ──
  const filtered = reports.filter((r) => {
    const q = searchQuery.toLowerCase();
    return (
      r.id.toLowerCase().includes(q) ||
      r.target_url.toLowerCase().includes(q) ||
      (r.extracted_ai_data?.analysis?.detected_platform || "").toLowerCase().includes(q) ||
      (r.violation_type || "").toLowerCase().includes(q)
    );
  });

  const completed  = reports.filter((r) => r.status === "completed").length;
  const inProgress = reports.filter((r) => r.status === "processing" || r.status === "pending_retry").length;

  return (
    <>
      {/* Legal Draft Modal */}
      {modalReport && (
        <LegalDraftModal
          report={modalReport}
          onClose={() => setModalReport(null)}
          onReportUpdate={(updated) => {
            setReports((prev) => prev.map((r) => (r.id === updated.id ? updated : r)));
            setModalReport(updated);
          }}
        />
      )}

      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        {/* Page Header */}
        <div className="flex items-start justify-between mb-8">
          <div>
            <p className="text-xs font-bold tracking-[0.25em] uppercase text-neutral-400 mb-1">Dashboard</p>
            <h1 className="text-2xl font-black text-black tracking-tight">Lacak Laporan</h1>
          </div>
          <button onClick={() => loadReports(true)} disabled={isRefreshing || isLoading}
            className="flex items-center gap-1.5 text-xs font-semibold border border-neutral-300 hover:border-black px-3 py-1.5 transition-colors disabled:opacity-50 mt-1">
            <svg className={`w-3 h-3 ${isRefreshing ? "animate-spin" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            {isRefreshing ? "Memuat..." : "Refresh"}
          </button>
        </div>

        {/* Search + Summary */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="flex-1 flex border border-black overflow-hidden focus-within:ring-2 focus-within:ring-black focus-within:ring-offset-1">
            <span className="bg-neutral-100 border-r border-black px-3 flex items-center">
              <svg className="w-3.5 h-3.5 text-neutral-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </span>
            <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari ID, platform, URL, atau jenis pelanggaran..."
              className="flex-1 px-4 py-2.5 text-sm outline-none bg-white placeholder:text-neutral-300" />
            {searchQuery && (
              <button onClick={() => setSearchQuery("")} className="px-3 text-neutral-400 hover:text-black text-xs">✕</button>
            )}
          </div>
          {!isLoading && (
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-xs bg-black text-white px-2.5 py-1 font-bold">{completed} Selesai</span>
              <span className="text-xs border border-neutral-300 text-neutral-600 px-2.5 py-1 font-bold">{inProgress} Proses</span>
            </div>
          )}
        </div>

        {/* Download Error Banner */}
        {downloadError && (
          <div className="bg-black text-white px-4 py-2.5 flex items-center justify-between gap-3 mb-4 text-xs">
            <span>⚠ {downloadError}</span>
            <button onClick={() => setDownloadError(null)} className="text-neutral-400 hover:text-white">✕</button>
          </div>
        )}

        {/* Fetch Error */}
        {fetchError && (
          <div className="border border-black bg-black text-white p-4 flex items-start gap-3 mb-6">
            <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <div className="flex-1">
              <p className="text-xs font-bold mb-0.5">Gagal memuat laporan</p>
              <p className="text-xs text-neutral-300">{fetchError}</p>
            </div>
            <button onClick={() => loadReports()} className="text-xs font-bold border border-white px-3 py-1 hover:bg-white/10 transition-colors flex-shrink-0">
              Coba Lagi
            </button>
          </div>
        )}

        {/* Skeleton */}
        {isLoading && (
          <div className="space-y-3">
            {[...Array(3)].map((_, i) => <SkeletonCard key={i} />)}
          </div>
        )}

        {/* Report List */}
        {!isLoading && !fetchError && (
          <div className="space-y-3">
            {filtered.length === 0 && (
              <div className="text-center py-16 border border-neutral-200">
                <svg className="w-10 h-10 text-neutral-200 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                    d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
                <p className="text-sm font-semibold text-neutral-400 mb-1">
                  {searchQuery ? "Tidak ada laporan yang cocok." : "Belum ada laporan."}
                </p>
                {!searchQuery && (
                  <p className="text-xs text-neutral-400">Ajukan laporan pertama Anda melalui menu Ajukan Takedown.</p>
                )}
              </div>
            )}

            {filtered.map((report) => {
              const isExpanded = expandedId === report.id;
              const cfg        = statusConfig[report.status];
              const platform   = report.extracted_ai_data?.analysis?.detected_platform || "—";
              const isCompleted = report.status === "completed";
              const isRetry     = report.status === "pending_retry";
              const isFailed    = report.status === "failed";
              const isProcessing = report.status === "processing";

              return (
                <div key={report.id} className="border border-black overflow-hidden">
                  {/* Card Header */}
                  <div className="p-4 sm:p-5">
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div>
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="font-mono text-sm font-black text-black">{shortId(report.id)}</span>
                          <span className={`text-xs font-bold px-2 py-0.5 ${cfg.className}`}>{cfg.label}</span>
                          {isProcessing && (
                            <span className="flex items-center gap-1 text-xs text-neutral-400">
                              <span className="w-1.5 h-1.5 rounded-full bg-black animate-pulse" />Live
                            </span>
                          )}
                          {isRetry && (
                            <span className="text-xs text-neutral-500 italic">Worker akan memproses ulang...</span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-xs text-neutral-400">
                          <span className="font-semibold text-black">{platform}</span>
                          <span>·</span>
                          <span>{formatDate(report.created_at)}</span>
                        </div>
                      </div>
                      <button onClick={() => setExpandedId(isExpanded ? null : report.id)}
                        className="flex-shrink-0 text-xs font-bold text-neutral-400 hover:text-black transition-colors">
                        {isExpanded ? "▲ Tutup" : "▼ Detail"}
                      </button>
                    </div>

                    <p className="text-xs text-neutral-500 font-mono truncate mb-4 max-w-xs sm:max-w-none">
                      {report.target_url}
                    </p>

                    {/* Pipeline Progress */}
                    <PipelineProgress status={report.status} />

                    {/* Mobile stage labels */}
                    <div className="flex justify-between mt-1.5 sm:hidden">
                      {PIPELINE_STAGES.map((s) => {
                        const { stage } = statusToStageInfo(report.status);
                        return (
                          <span key={s.id} className={`text-[9px] font-medium flex-1 text-center ${stage >= s.id ? "text-black" : "text-neutral-400"}`}>
                            {s.label.split(" ")[0]}
                          </span>
                        );
                      })}
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-wrap gap-2 mt-4">
                      <button onClick={() => setExpandedId(isExpanded ? null : report.id)}
                        className="border border-black text-black text-xs font-bold tracking-wide uppercase px-4 py-2 hover:bg-neutral-50 transition-colors">
                        {isExpanded ? "Sembunyikan" : "Lihat Detail"}
                      </button>

                      {isCompleted && (
                        <>
                          {/* Lihat Surat Lengkap — opens modal */}
                          <button onClick={() => setModalReport(report)}
                            className="border border-black text-black text-xs font-bold tracking-wide uppercase px-4 py-2 hover:bg-neutral-50 transition-colors flex items-center gap-1.5">
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            Lihat Surat
                          </button>

                          {/* Unduh PDF */}
                          <button
                            onClick={() => handleDownload(report)}
                            disabled={downloadingId === report.id}
                            className="bg-black text-white text-xs font-bold tracking-wide uppercase px-4 py-2 hover:bg-neutral-800 disabled:opacity-50 transition-colors flex items-center gap-1.5">
                            {downloadingId === report.id ? (
                              <>
                                <svg className="w-3 h-3 animate-spin" fill="none" viewBox="0 0 24 24">
                                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                                </svg>
                                Mengunduh...
                              </>
                            ) : (
                              <>
                                <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                    d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                Unduh PDF
                              </>
                            )}
                          </button>
                        </>
                      )}

                      {(isRetry || isFailed) && (
                        <button onClick={() => loadReports(true)}
                          className="border border-black text-black text-xs font-bold tracking-wide uppercase px-4 py-2 hover:bg-neutral-50 transition-colors">
                          Refresh Status
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Expandable Detail Panel */}
                  {isExpanded && (
                    <div className="border-t border-neutral-200 bg-neutral-50 px-4 sm:px-5 py-4 space-y-4">
                      <h4 className="text-xs font-black tracking-[0.2em] uppercase text-neutral-500">Rincian Laporan</h4>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {[
                          { label: "UUID Laporan", value: report.id },
                          { label: "Status", value: cfg.label },
                          { label: "Tanggal", value: formatDate(report.created_at) },
                          { label: "Kapasitas Pelapor", value: report.complainant_capacity || "—" },
                          { label: "Jenis Pelanggaran", value: report.violation_type || "—" },
                          { label: "Platform Terdeteksi", value: platform },
                        ].map((item) => (
                          <div key={item.label} className="flex flex-col gap-0.5">
                            <span className="text-xs text-neutral-400">{item.label}</span>
                            <span className="text-xs font-bold text-black break-all">{item.value}</span>
                          </div>
                        ))}
                      </div>

                      {report.evidence_hash && (
                        <div className="border-t border-neutral-200 pt-3">
                          <span className="text-xs text-neutral-400 block mb-1">Fingerprint SHA-256</span>
                          <span className="text-xs font-mono text-black break-all">{report.evidence_hash}</span>
                        </div>
                      )}

                      <div className="border-t border-neutral-200 pt-3">
                        <span className="text-xs text-neutral-400 block mb-1">URL Target</span>
                        <span className="text-xs font-mono text-black break-all">{report.target_url}</span>
                      </div>

                      {report.extracted_ai_data?.analysis?.summary_analysis && (
                        <div className="border-t border-neutral-200 pt-3">
                          <span className="text-xs text-neutral-400 block mb-1.5">Ringkasan Analisis Gemini</span>
                          <p className="text-xs text-black leading-relaxed bg-white border border-neutral-200 p-3">
                            {report.extracted_ai_data.analysis.summary_analysis}
                          </p>
                        </div>
                      )}

                      {(report.extracted_ai_data?.analysis?.legal_indicators?.length ?? 0) > 0 && (
                        <div className="border-t border-neutral-200 pt-3">
                          <span className="text-xs text-neutral-400 block mb-1.5">Indikator Hukum Terdeteksi</span>
                          <ul className="space-y-1">
                            {report.extracted_ai_data!.analysis!.legal_indicators!.map((ind, i) => (
                              <li key={i} className="flex items-start gap-2 text-xs text-black">
                                <span className="mt-0.5 text-neutral-400">›</span>
                                {ind}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {isCompleted && report.extracted_ai_data?.legal_draft && (
                        <div className="border-t border-neutral-200 pt-3 flex gap-2">
                          <button onClick={() => setModalReport(report)}
                            className="text-xs font-bold text-black border-b border-black pb-0.5 hover:text-neutral-600 transition-colors">
                            Lihat Surat Lengkap →
                          </button>
                          <button onClick={() => handleDownload(report)} disabled={downloadingId === report.id}
                            className="text-xs font-bold text-neutral-500 border-b border-neutral-400 pb-0.5 hover:text-black transition-colors disabled:opacity-50">
                            {downloadingId === report.id ? "Mengunduh..." : "Unduh PDF →"}
                          </button>
                        </div>
                      )}

                      {report.extracted_ai_data?.error && (
                        <div className="border-t border-neutral-200 pt-3 text-xs text-neutral-500">
                          ⚠ {report.extracted_ai_data.error}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* Pagination footer */}
        {!isLoading && !fetchError && filtered.length > 0 && (
          <div className="mt-8 flex items-center justify-between text-xs text-neutral-400">
            <span>Menampilkan {filtered.length} dari {reports.length} laporan</span>
            {(inProgress > 0) && (
              <span className="flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-black animate-pulse" />
                Auto-refresh aktif setiap 15 detik
              </span>
            )}
          </div>
        )}
      </div>
    </>
  );
}
