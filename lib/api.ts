/**
 * Centralized API client for SOLIVASI RTBF.
 * All backend communication goes through these helpers.
 */

const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api";

// ────────────────────────────────────────────────────────────
// Types
// ────────────────────────────────────────────────────────────

export interface ReportRecord {
  id: string;
  user_id: string;
  chronology: string;
  target_url: string;
  evidence_file_path: string | null;
  evidence_hash: string | null;
  complainant_capacity: string | null;
  violation_type: string | null;
  reporter_name?: string | null;
  reporter_address?: string | null;
  reporter_phone?: string | null;
  reporter_email?: string | null;
  extracted_ai_data: {
    analysis?: {
      detected_platform?: string;
      target_url?: string;
      violation_category?: string;
      legal_indicators?: string[];
      summary_analysis?: string;
    };
    legal_draft?: string;
    drafts?: {
      platform?: string;
      komdigi?: string;
      kepolisian?: string;
    };
    processed_at?: string;
    dispatch_logs?: {
      platform?: { success: boolean; recipient: string; sentAt: string; error?: string };
      komdigi?: { success: boolean; recipient: string; sentAt: string; error?: string };
      kepolisian?: { success: boolean; recipient: string; sentAt: string; error?: string };
    };
    dispatched_at?: string;
    error?: string;
  } | null;
  status: "processing" | "pending_retry" | "completed" | "failed";
  created_at: string;
}

export interface SubmitReportPayload {
  chronology: string;
  target_url: string;
  complainant_capacity?: string;
  violation_type?: string;
  evidence?: File | null;
  reporter_name?: string;
  reporter_address?: string;
  reporter_phone?: string;
  reporter_email?: string;
}

export interface SubmitReportResponse {
  message: string;
  report: ReportRecord;
}

export interface ApiError {
  error: string;
}

// ────────────────────────────────────────────────────────────
// Helpers
// ────────────────────────────────────────────────────────────

/**
 * Retrieve the Supabase access token from localStorage.
 * In a full integration this would come from the Supabase auth session.
 */
function getAuthToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("sb_access_token");
}

function authHeaders(): HeadersInit {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// ────────────────────────────────────────────────────────────
// API Functions
// ────────────────────────────────────────────────────────────

/**
 * Submit a new RTBF report with optional evidence file.
 * Sends multipart/form-data to POST /reports/submit.
 */
export async function submitReport(
  payload: SubmitReportPayload,
  accessToken?: string
): Promise<SubmitReportResponse> {
  const formData = new FormData();
  formData.append("chronology", payload.chronology);
  formData.append("target_url", payload.target_url);

  if (payload.complainant_capacity) {
    formData.append("complainant_capacity", payload.complainant_capacity);
  }
  if (payload.violation_type) {
    formData.append("violation_type", payload.violation_type);
  }
  if (payload.reporter_name)    formData.append("reporter_name",    payload.reporter_name);
  if (payload.reporter_address) formData.append("reporter_address", payload.reporter_address);
  if (payload.reporter_phone)   formData.append("reporter_phone",   payload.reporter_phone);
  if (payload.reporter_email)   formData.append("reporter_email",   payload.reporter_email);
  if (payload.evidence) {
    formData.append("evidence", payload.evidence);
  }

  const token = accessToken || getAuthToken();
  const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};

  const res = await fetch(`${BASE_URL}/reports/submit`, {
    method: "POST",
    headers, // Do NOT set Content-Type — browser sets it with boundary for FormData
    body: formData,
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error((data as ApiError).error || `Server error: ${res.status}`);
  }

  return data as SubmitReportResponse;
}

/**
 * Fetch all reports for the authenticated user.
 * GET /reports → returns array of ReportRecord.
 */
export async function fetchMyReports(): Promise<ReportRecord[]> {
  const res = await fetch(`${BASE_URL}/reports`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
    },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error((data as ApiError).error || `Server error: ${res.status}`);
  }

  return data as ReportRecord[];
}

/**
 * Fetch a single report by its UUID.
 * GET /reports/:id
 */
export async function fetchReportById(id: string): Promise<ReportRecord> {
  const res = await fetch(`${BASE_URL}/reports/${id}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
    },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error((data as ApiError).error || `Server error: ${res.status}`);
  }

  return data as ReportRecord;
}

/**
 * Download the PDF legal draft for a completed report.
 * GET /reports/:id/download
 * Triggers browser file download automatically.
 */
export async function downloadReportPDF(id: string): Promise<void> {
  const res = await fetch(`${BASE_URL}/reports/${id}/download`, {
    method: "GET",
    headers: authHeaders(),
  });

  if (!res.ok) {
    // Try to parse JSON error body
    try {
      const errData = await res.json();
      throw new Error((errData as ApiError).error || `Server error: ${res.status}`);
    } catch {
      throw new Error(`Server error: ${res.status}`);
    }
  }

  // Create a blob URL and trigger the download
  const blob = await res.blob();
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");
  a.href     = url;
  a.download = `solivasi-rtbf-${id.slice(0, 8)}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
/**
 * Download a specific-target PDF legal draft for a completed report.
 * GET /reports/:id/download?target=platform|komdigi|kepolisian
 */
export async function downloadTargetPDF(
  id: string,
  target: "platform" | "komdigi" | "kepolisian" = "platform"
): Promise<void> {
  const res = await fetch(`${BASE_URL}/reports/${id}/download?target=${target}`, {
    method: "GET",
    headers: authHeaders(),
  });

  if (!res.ok) {
    try {
      const errData = await res.json();
      throw new Error((errData as ApiError).error || `Server error: ${res.status}`);
    } catch {
      throw new Error(`Server error: ${res.status}`);
    }
  }

  const blob = await res.blob();
  const url  = URL.createObjectURL(blob);
  const a    = document.createElement("a");
  a.href     = url;
  a.download = `solivasi-rtbf-${target}-${id.slice(0, 8)}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

/**
 * Dispatch multi-target emails (Platform, Komdigi, Kepolisian) for a completed report.
 * POST /reports/:id/dispatch
 */
export async function dispatchReport(id: string): Promise<{
  message: string;
  dispatch_logs: Partial<Record<"platform" | "komdigi" | "kepolisian", {
    success: boolean;
    recipient: string;
    sentAt: string;
    error?: string;
  }>>;
}> {
  const res = await fetch(`${BASE_URL}/reports/${id}/dispatch`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...authHeaders(),
    },
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error((data as ApiError).error || `Server error: ${res.status}`);
  }

  return data;
}
