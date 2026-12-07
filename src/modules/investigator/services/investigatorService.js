/**
 * MODULE 6 — INVESTIGATOR SERVICE
 * Connects to the Python FastAPI backend with SQLite persistence.
 * Replaces client-side in-memory mock data with asynchronous REST API calls.
 */

const API_BASE_URL =
  (typeof import.meta !== "undefined" &&
    import.meta.env &&
    import.meta.env.VITE_API_BASE_URL) ||
  "http://127.0.0.1:8000/api";

/**
 * Standard fetch wrapper with structured error parsing and network diagnostics
 */
async function apiRequest(endpoint, options = {}) {
  const url = `${API_BASE_URL}${endpoint}`;
  const config = {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  };

  try {
    const res = await fetch(url, config);

    if (!res.ok) {
      let errorMessage = `HTTP ${res.status}: ${res.statusText}`;
      try {
        const errorData = await res.json();
        if (errorData && errorData.detail) {
          if (Array.isArray(errorData.detail)) {
            errorMessage = errorData.detail
              .map((d) => d.msg || JSON.stringify(d))
              .join("; ");
          } else {
            errorMessage = errorData.detail;
          }
        }
      } catch {
        // Keep status text default
      }
      throw new Error(errorMessage);
    }

    return await res.json();
  } catch (err) {
    // Detect network / connection refusal
    if (
      err.name === "TypeError" &&
      (err.message.includes("fetch") || err.message.includes("Failed"))
    ) {
      throw new Error(
        `Backend service unavailable at ${API_BASE_URL}. Ensure FastAPI is running on port 8000.`
      );
    }
    throw err;
  }
}

/**
 * Public Investigator Service API
 */
export const investigatorService = {
  /**
   * Health check to probe backend connectivity
   */
  async checkHealth() {
    return apiRequest("/health");
  },

  /**
   * Fetch cases with search, filtering, and pagination from SQLite backend
   */
  async getCases({
    search = "",
    status = "ALL",
    severity = "ALL",
    category = "All Categories",
    page = 1,
    limit = 8,
  } = {}) {
    const params = new URLSearchParams();
    if (search) params.append("search", search);
    if (status) params.append("status", status);
    if (severity) params.append("severity", severity);
    if (category) params.append("category", category);
    params.append("page", String(page));
    params.append("limit", String(limit));

    return apiRequest(`/cases?${params.toString()}`);
  },

  /**
   * Fetch single case dossier by ID with all wallets, evidence, and timeline
   */
  async getCaseById(id) {
    return apiRequest(`/cases/${encodeURIComponent(id)}`);
  },

  /**
   * Fetch aggregated forensic dashboard metrics
   */
  async getDashboardStats() {
    return apiRequest("/stats");
  },

  /**
   * Update case workflow status with mandatory operational notes
   */
  async updateCaseStatus(caseId, newStatus, reasonNotes, officerName) {
    return apiRequest(`/cases/${encodeURIComponent(caseId)}/status`, {
      method: "PATCH",
      body: JSON.stringify({
        status: newStatus,
        notes: reasonNotes,
        officer: officerName,
      }),
    });
  },

  /**
   * Record investigator evidence verdict with mandatory justification
   */
  async updateEvidenceVerdict(
    caseId,
    evidenceId,
    verdict,
    justification,
    officerName
  ) {
    return apiRequest(`/evidence/${encodeURIComponent(evidenceId)}/verdict`, {
      method: "PATCH",
      body: JSON.stringify({
        verdict,
        justification,
        officer: officerName,
      }),
    });
  },

  /**
   * Issue simulated centralized exchange freeze notice
   */
  async submitExchangeFreeze(
    caseId,
    walletAddress,
    exchangeName,
    officerName
  ) {
    return apiRequest("/freeze-requests", {
      method: "POST",
      body: JSON.stringify({
        caseId,
        walletAddress,
        exchangeName,
        officerName,
      }),
    });
  },

  /**
   * Fetch chronological audit ledger entries
   */
  async getAuditLogs({
    actionType = "ALL",
    searchQuery = "",
    limit = 50,
  } = {}) {
    const params = new URLSearchParams();
    if (actionType) params.append("actionType", actionType);
    if (searchQuery) params.append("searchQuery", searchQuery);
    params.append("limit", String(limit));

    return apiRequest(`/audit-logs?${params.toString()}`);
  },

  /**
   * Reset backend database back to initial clean demo state
   */
  async resetToDefault() {
    return apiRequest("/demo/reset", {
      method: "POST",
    });
  },

  /**
   * Get direct download URL for case dossier JSON export
   */
  getExportUrl(caseId) {
    return `${API_BASE_URL}/cases/${encodeURIComponent(caseId)}/export`;
  },
};
