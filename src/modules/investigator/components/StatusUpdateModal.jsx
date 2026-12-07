import { useState } from "react";
import { X, ShieldAlert, CheckCircle2, AlertCircle } from "lucide-react";
import { CASE_STATUSES, SYSTEM_OFFICERS } from "../data/mockData.js";

export default function StatusUpdateModal({
  caseObj,
  onClose,
  onSubmitStatus,
  currentOfficer = "Inspector K. Vance",
}) {
  const [newStatus, setNewStatus] = useState(caseObj.status);
  const [notes, setNotes] = useState("");
  const [officer, setOfficer] = useState(currentOfficer);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Exclude "ALL" option from status selection
  const validStatuses = CASE_STATUSES.filter((s) => s.value !== "ALL");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!notes.trim()) {
      setError("Operational notes and justification are mandatory for status changes.");
      return;
    }

    if (newStatus === caseObj.status) {
      setError("Please choose a different status than the current status.");
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitStatus(caseObj.id, newStatus, notes.trim(), officer);
      onClose();
    } catch (err) {
      setError(err.message || "Failed to update case status");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-container"
        style={{ maxWidth: 540 }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <div className="modal-title">
            <ShieldAlert size={18} style={{ color: "var(--inv-yellow)" }} />
            <span>Update Case Status — {caseObj.id}</span>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ gap: 16 }}>
            {/* Current Status Banner */}
            <div
              style={{
                background: "var(--inv-card)",
                padding: "12px 16px",
                borderRadius: 6,
                border: "1px solid var(--inv-border)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                fontSize: 13,
              }}
            >
              <span style={{ color: "var(--inv-text-muted)" }}>Current Workflow Status:</span>
              <span className={`status-badge ${caseObj.status}`}>
                {caseObj.status.replace(/_/g, " ")}
              </span>
            </div>

            {/* Target Status Dropdown */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label htmlFor="target-status" style={{ fontSize: 12, fontWeight: 600, color: "var(--inv-text-main)" }}>
                Target Status <span style={{ color: "var(--inv-red)" }}>*</span>
              </label>
              <select
                id="target-status"
                className="filter-select"
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value)}
              >
                {validStatuses.map((st) => (
                  <option key={st.value} value={st.value}>
                    {st.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Investigator Identity */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <label htmlFor="officer-select" style={{ fontSize: 12, fontWeight: 600, color: "var(--inv-text-main)" }}>
                Authorizing Investigator <span style={{ color: "var(--inv-red)" }}>*</span>
              </label>
              <select
                id="officer-select"
                className="filter-select"
                value={officer}
                onChange={(e) => setOfficer(e.target.value)}
              >
                {SYSTEM_OFFICERS.map((off) => (
                  <option key={off} value={off}>
                    {off}
                  </option>
                ))}
              </select>
            </div>

            {/* Mandatory Notes */}
            <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <label htmlFor="status-notes" style={{ fontSize: 12, fontWeight: 600, color: "var(--inv-text-main)" }}>
                  Forensic Rationale & Operational Notes <span style={{ color: "var(--inv-red)" }}>*</span>
                </label>
                <span style={{ fontSize: 11, color: "var(--inv-text-muted)" }}>Mandatory for Audit Trail</span>
              </div>
              <textarea
                id="status-notes"
                className={`justification-textarea ${error ? "error" : ""}`}
                style={{ minHeight: 90 }}
                placeholder="Explain the investigative basis for this transition (e.g., CEX subpoena received, funds traced to Tornado Cash, evidence authenticated)..."
                value={notes}
                onChange={(e) => {
                  setNotes(e.target.value);
                  if (error) setError("");
                }}
              />
            </div>

            {error && (
              <div style={{ color: "var(--inv-red)", fontSize: 12, display: "flex", alignItems: "center", gap: 6 }}>
                <AlertCircle size={14} />
                <span>{error}</span>
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="action-btn"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>

            <button
              type="submit"
              className="action-btn primary"
              disabled={submitting}
            >
              <CheckCircle2 size={14} />
              <span>{submitting ? "Recording..." : "Record Status Update"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

