import { useState } from "react";
import {
  X,
  FileText,
  Shield,
  Wallet,
  Clock,
  User,
  Download,
  Edit3,
  Building2,
  CheckCircle,
} from "lucide-react";
import EvidenceReviewSection from "./EvidenceReviewSection.jsx";
import ExchangeMatchSection from "./ExchangeMatchSection.jsx";

export default function CaseDetailModal({
  caseObj,
  onClose,
  onOpenStatusModal,
  onVerdictSubmit,
  onFreezeRequest,
}) {
  const [activeTab, setActiveTab] = useState("overview"); // "overview" | "evidence" | "wallets"
  const [exportNotice, setExportNotice] = useState(false);

  if (!caseObj) return null;

  function handleExport() {
    const dataStr =
      "data:text/json;charset=utf-8," +
      encodeURIComponent(JSON.stringify(caseObj, null, 2));
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute(
      "download",
      `FORENSIC-DOSSIER-${caseObj.id}.json`
    );
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    setExportNotice(true);
    setTimeout(() => setExportNotice(false), 3000);
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-container"
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 960 }}
      >
        {/* Header */}
        <div className="modal-header">
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
              <span
                style={{
                  fontFamily: "ui-monospace, monospace",
                  fontWeight: 700,
                  fontSize: 15,
                  color: "var(--inv-yellow)",
                }}
              >
                {caseObj.id}
              </span>
              <span className={`status-badge ${caseObj.status}`}>
                {caseObj.status.replace(/_/g, " ")}
              </span>
              <span className={`badge ${caseObj.severity === "CRITICAL" ? "badge-critical" : "badge-high"}`}>
                {caseObj.severity}
              </span>
            </div>
            <div style={{ fontSize: 16, fontWeight: 700, color: "#ffffff" }}>
              {caseObj.title}
            </div>
          </div>

          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close dossier"
          >
            <X size={20} />
          </button>
        </div>

        {/* Sub-tabs */}
        <div style={{ padding: "0 24px", background: "var(--inv-surface)", borderBottom: "1px solid var(--inv-border)" }}>
          <div className="modal-subtabs" style={{ marginBottom: 0 }}>
            <button
              type="button"
              className={`modal-subtab ${activeTab === "overview" ? "active" : ""}`}
              onClick={() => setActiveTab("overview")}
            >
              <FileText size={14} />
              <span>Case Dossier & Timeline</span>
            </button>

            <button
              type="button"
              className={`modal-subtab ${activeTab === "evidence" ? "active" : ""}`}
              onClick={() => setActiveTab("evidence")}
            >
              <Shield size={14} />
              <span>Evidence Verification ({caseObj.evidence.length})</span>
            </button>

            <button
              type="button"
              className={`modal-subtab ${activeTab === "wallets" ? "active" : ""}`}
              onClick={() => setActiveTab("wallets")}
            >
              <Wallet size={14} />
              <span>Suspect Wallets & CEX Inflow ({caseObj.wallets.length})</span>
            </button>
          </div>
        </div>

        {/* Body Content based on active subtab */}
        <div className="modal-body">
          {activeTab === "overview" && (
            <>
              {/* Dossier Grid */}
              <div className="dossier-grid">
                {/* Victim Profile */}
                <div className="dossier-card">
                  <div className="dossier-card-title">
                    <User size={13} style={{ color: "var(--inv-yellow)" }} />
                    <span>Victim & Complainant Details</span>
                  </div>
                  <div className="dossier-item">
                    <span className="dossier-label">Complainant Name</span>
                    <span className="dossier-value">{caseObj.victim.name}</span>
                  </div>
                  <div className="dossier-item">
                    <span className="dossier-label">Contact / Email</span>
                    <span className="dossier-value">{caseObj.victim.email}</span>
                  </div>
                  <div className="dossier-item">
                    <span className="dossier-label">Jurisdiction / Country</span>
                    <span className="dossier-value">{caseObj.victim.country}</span>
                  </div>
                  <div className="dossier-item">
                    <span className="dossier-label">Assigned Lead Officer</span>
                    <span className="dossier-value">{caseObj.assignedOfficer}</span>
                  </div>
                </div>

                {/* Financial Loss Breakdown */}
                <div className="dossier-card">
                  <div className="dossier-card-title">
                    <Building2 size={13} style={{ color: "var(--inv-yellow)" }} />
                    <span>Financial Loss Accounting</span>
                  </div>
                  <div className="dossier-item">
                    <span className="dossier-label">Reported Fiat Equivalence</span>
                    <span className="dossier-value highlight">{caseObj.victim.lossFiat}</span>
                  </div>
                  <div className="dossier-item">
                    <span className="dossier-label">Stolen Cryptocurrency Denomination</span>
                    <span className="dossier-value">{caseObj.victim.cryptoLoss}</span>
                  </div>
                  <div className="dossier-item">
                    <span className="dossier-label">Primary Exploit Vector</span>
                    <span className="dossier-value">{caseObj.category}</span>
                  </div>
                  <div className="dossier-item">
                    <span className="dossier-label">Initial Incident Report Date</span>
                    <span className="dossier-value">{caseObj.reportedDate}</span>
                  </div>
                </div>
              </div>

              {/* Narrative Description */}
              <div className="dossier-card">
                <div className="dossier-card-title">
                  <FileText size={13} style={{ color: "var(--inv-yellow)" }} />
                  <span>Incident Forensic Narrative</span>
                </div>
                <p style={{ fontSize: 13, lineHeight: 1.6, color: "var(--inv-text-main)", margin: 0 }}>
                  {caseObj.victim.description}
                </p>
              </div>

              {/* Forensic Timeline */}
              <div className="dossier-card">
                <div className="dossier-card-title">
                  <Clock size={13} style={{ color: "var(--inv-yellow)" }} />
                  <span>Chain of Custody & Action Timeline</span>
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 10 }}>
                  {caseObj.timeline.map((item, index) => (
                    <div
                      key={index}
                      style={{
                        display: "flex",
                        alignItems: "flex-start",
                        gap: 12,
                        fontSize: 12,
                        borderLeft: "2px solid var(--inv-border)",
                        paddingLeft: 12,
                        position: "relative",
                      }}
                    >
                      <div
                        style={{
                          position: "absolute",
                          left: -5,
                          top: 4,
                          width: 8,
                          height: 8,
                          borderRadius: "50%",
                          background: "var(--inv-yellow)",
                        }}
                      />
                      <div style={{ minWidth: 140, color: "var(--inv-text-muted)", fontFamily: "monospace" }}>
                        {item.timestamp}
                      </div>
                      <div style={{ flex: 1 }}>
                        <strong style={{ color: "#ffffff" }}>{item.actor}:</strong>{" "}
                        <span style={{ color: "var(--inv-text-main)" }}>{item.event}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {activeTab === "evidence" && (
            <EvidenceReviewSection
              evidence={caseObj.evidence}
              caseId={caseObj.id}
              onVerdictSubmit={onVerdictSubmit}
              officerName={caseObj.assignedOfficer}
            />
          )}

          {activeTab === "wallets" && (
            <ExchangeMatchSection
              wallets={caseObj.wallets}
              caseId={caseObj.id}
              onFreezeRequest={onFreezeRequest}
            />
          )}
        </div>

        {/* Footer Actions */}
        <div className="modal-footer">
          {exportNotice && (
            <span style={{ color: "var(--inv-green)", fontSize: 12, display: "flex", alignItems: "center", gap: 4, marginRight: "auto" }}>
              <CheckCircle size={14} /> Dossier JSON Exported
            </span>
          )}

          <button
            type="button"
            className="action-btn"
            onClick={handleExport}
            title="Download immutable forensic record as JSON"
          >
            <Download size={14} />
            <span>Export Dossier (JSON)</span>
          </button>

          <button
            type="button"
            className="action-btn primary"
            onClick={() => onOpenStatusModal(caseObj)}
          >
            <Edit3 size={14} />
            <span>Update Workflow Status</span>
          </button>
        </div>
      </div>
    </div>
  );
}

