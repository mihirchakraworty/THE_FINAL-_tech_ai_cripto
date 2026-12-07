import { useState } from "react";
import {
  FileCheck2,
  FileX2,
  FileQuestion,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

export default function EvidenceReviewSection({
  evidence = [],
  onVerdictSubmit,
  officerName = "Inspector K. Vance",
}) {
  const [justifications, setJustifications] = useState({});
  const [errors, setErrors] = useState({});
  const [submittingId, setSubmittingId] = useState(null);

  function handleTextChange(evidenceId, text) {
    setJustifications((prev) => ({ ...prev, [evidenceId]: text }));
    if (errors[evidenceId]) {
      setErrors((prev) => ({ ...prev, [evidenceId]: "" }));
    }
  }

  async function handleVerdict(evidenceId, verdict) {
    const text = justifications[evidenceId] || "";
    if (!text.trim()) {
      setErrors((prev) => ({
        ...prev,
        [evidenceId]: "Mandatory: Please provide a forensic justification note.",
      }));
      return;
    }

    setSubmittingId(evidenceId);
    try {
      await onVerdictSubmit(evidenceId, verdict, text.trim());
      // Clear out field
      setJustifications((prev) => ({ ...prev, [evidenceId]: "" }));
    } finally {
      setSubmittingId(null);
    }
  }

  return (
    <div className="evidence-list">
      {evidence.length === 0 ? (
        <div style={{ color: "var(--inv-text-muted)", fontSize: 13, textAlign: "center", padding: "20px 0" }}>
          No evidence items uploaded for this case.
        </div>
      ) : (
        evidence.map((ev) => {
          const isPending = ev.status === "PENDING";
          const isApproved = ev.status === "APPROVED";
          const isRejected = ev.status === "REJECTED";

          return (
            <div className="evidence-item-card" key={ev.id}>
              <div className="evidence-header">
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <span
                      style={{
                        fontFamily: "ui-monospace, monospace",
                        fontSize: 11,
                        color: "var(--inv-yellow)",
                        fontWeight: 700,
                      }}
                    >
                      {ev.id}
                    </span>
                    <span className="badge" style={{ background: "rgba(255,255,255,0.08)" }}>
                      {ev.type.replace(/_/g, " ")}
                    </span>
                    <span style={{ fontSize: 11, color: "var(--inv-text-muted)" }}>
                      Submitted: {ev.submittedDate}
                    </span>
                  </div>
                  <div className="evidence-title">{ev.title}</div>
                </div>

                <div>
                  {isApproved && (
                    <span className="badge badge-low" style={{ background: "var(--inv-green-bg)", color: "var(--inv-green)", borderColor: "rgba(14,203,129,0.4)" }}>
                      <FileCheck2 size={12} />
                      APPROVED
                    </span>
                  )}
                  {isRejected && (
                    <span className="badge badge-critical">
                      <FileX2 size={12} />
                      REJECTED
                    </span>
                  )}
                  {isPending && (
                    <span className="badge badge-medium">
                      <FileQuestion size={12} />
                      PENDING REVIEW
                    </span>
                  )}
                </div>
              </div>

              <div className="evidence-desc">
                {ev.details}
                {ev.explorerUrl && (
                  <div style={{ marginTop: 6 }}>
                    <a
                      href={ev.explorerUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      style={{
                        color: "var(--inv-yellow)",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                        fontSize: 11,
                      }}
                    >
                      <span>Simulated Explorer Trace</span>
                      <ExternalLink size={11} />
                    </a>
                  </div>
                )}
              </div>

              {/* Review History / Notes if already reviewed */}
              {ev.reviewerNote && (
                <div
                  style={{
                    fontSize: 12,
                    background: "rgba(255, 255, 255, 0.03)",
                    padding: "8px 12px",
                    borderRadius: 6,
                    borderLeft: `3px solid ${isApproved ? "var(--inv-green)" : "var(--inv-red)"}`,
                  }}
                >
                  <div style={{ fontWeight: 600, color: "#ffffff", marginBottom: 2 }}>
                    Reviewer Note ({ev.reviewedBy || officerName} • {ev.reviewedAt || "Recorded"}):
                  </div>
                  <div style={{ color: "var(--inv-text-main)" }}>{ev.reviewerNote}</div>
                </div>
              )}

              {/* Reviewer Action Box (Available for pending items or re-evaluating) */}
              <div className="evidence-verdict-box">
                <div style={{ fontSize: 12, fontWeight: 600, color: "var(--inv-text-main)", display: "flex", alignItems: "center", gap: 6 }}>
                  <ShieldCheck size={14} style={{ color: "var(--inv-yellow)" }} />
                  <span>{isPending ? "Investigator Admissibility Review" : "Amend Forensic Verdict"}</span>
                </div>

                <textarea
                  className={`justification-textarea ${errors[ev.id] ? "error" : ""}`}
                  placeholder="Enter mandatory forensic evaluation justification, corroboration findings, or dismissal rationale..."
                  value={justifications[ev.id] || ""}
                  onChange={(e) => handleTextChange(ev.id, e.target.value)}
                />

                {errors[ev.id] && (
                  <div style={{ color: "var(--inv-red)", fontSize: 12, display: "flex", alignItems: "center", gap: 5 }}>
                    <AlertCircle size={13} />
                    <span>{errors[ev.id]}</span>
                  </div>
                )}

                <div className="verdict-buttons">
                  <button
                    type="button"
                    className="verdict-btn approve"
                    disabled={submittingId === ev.id}
                    onClick={() => handleVerdict(ev.id, "APPROVED")}
                  >
                    <FileCheck2 size={13} />
                    <span>{submittingId === ev.id ? "Saving..." : "Approve as Admissible Proof"}</span>
                  </button>

                  <button
                    type="button"
                    className="verdict-btn reject"
                    disabled={submittingId === ev.id}
                    onClick={() => handleVerdict(ev.id, "REJECTED")}
                  >
                    <FileX2 size={13} />
                    <span>{submittingId === ev.id ? "Saving..." : "Reject / Insufficient Evidence"}</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
