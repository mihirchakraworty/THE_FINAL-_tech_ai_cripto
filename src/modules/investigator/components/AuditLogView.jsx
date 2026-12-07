import { Search, ShieldAlert, History } from "lucide-react";

export default function AuditLogView({
  logs = [],
  actionFilter,
  searchQuery,
  onActionFilterChange,
  onSearchChange,
  onSelectCase,
}) {
  function getActionBadge(action, badgeType) {
    switch (action) {
      case "STATUS_UPDATE":
        return <span className={`badge ${badgeType === "danger" ? "badge-critical" : "badge-medium"}`}>STATUS CHANGE</span>;
      case "EVIDENCE_VERDICT":
        return <span className={`badge ${badgeType === "success" ? "badge-low" : "badge-critical"}`}>EVIDENCE VERDICT</span>;
      case "EXCHANGE_FREEZE_REQUEST":
        return <span className="badge badge-high">FREEZE REQUEST</span>;
      default:
        return <span className="badge">{action}</span>;
    }
  }

  return (
    <div>
      {/* Header and Controls */}
      <div className="filter-card">
        <div className="filter-main-row">
          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              className="search-input"
              placeholder="Search audit trail by Case ID, investigator officer, or keyword..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>

          <select
            className="filter-select"
            value={actionFilter}
            onChange={(e) => onActionFilterChange(e.target.value)}
            aria-label="Filter audit actions"
          >
            <option value="ALL">All Action Types</option>
            <option value="STATUS_UPDATE">Status Transitions</option>
            <option value="EVIDENCE_VERDICT">Evidence Evaluations</option>
            <option value="EXCHANGE_FREEZE_REQUEST">Exchange Freeze Notices</option>
          </select>
        </div>

        <div className="filter-footer-info">
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <History size={13} />
            <span>
              Immutable Audit Ledger: <strong>{logs.length}</strong> recorded investigator operations
            </span>
          </div>
          <span>Cryptographic tamper-evidence ledger enabled</span>
        </div>
      </div>

      {/* Audit Entries List */}
      <div className="audit-timeline">
        {logs.length === 0 ? (
          <div className="table-card" style={{ padding: "48px 24px", textAlign: "center" }}>
            <ShieldAlert size={36} style={{ color: "var(--inv-text-muted)", margin: "0 auto 12px" }} />
            <h3 style={{ margin: "0 0 6px", color: "#ffffff" }}>No audit log entries match criteria</h3>
            <p style={{ color: "var(--inv-text-muted)", fontSize: 13, margin: 0 }}>
              Adjust your search query or action filter to view earlier recorded operations.
            </p>
          </div>
        ) : (
          logs.map((log) => (
            <div className="audit-entry" key={log.id}>
              <div className="audit-time-col">
                <div>{log.timestamp}</div>
                <div style={{ color: "var(--inv-text-subtle)", marginTop: 2 }}>{log.id}</div>
              </div>

              <div className="audit-content-col">
                <div className="audit-title-row">
                  {getActionBadge(log.action, log.badgeType)}
                  <span className="audit-actor">{log.actor}</span>
                  <span style={{ color: "var(--inv-text-subtle)" }}>•</span>
                  <button
                    type="button"
                    onClick={() => onSelectCase && onSelectCase(log.caseId)}
                    style={{
                      background: "none",
                      border: "none",
                      padding: 0,
                      color: "var(--inv-yellow)",
                      fontFamily: "ui-monospace, monospace",
                      fontWeight: 700,
                      fontSize: 12,
                      cursor: "pointer",
                      textDecoration: "underline",
                    }}
                    title="Jump to case details"
                  >
                    {log.caseId}
                  </button>
                </div>

                <div className="audit-summary">{log.summary}</div>
                <div className="audit-details">{log.details}</div>
                <div className="audit-hash">Integrity Hash: {log.verificationHash}</div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
