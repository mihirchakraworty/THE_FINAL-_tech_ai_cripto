import {
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Wallet,
  Clock,
  Edit3,
} from "lucide-react";

export default function CaseTable({
  cases,
  onViewCase,
  onOpenStatusModal,
  currentPage,
  totalPages,
  onPageChange,
  totalCount,
}) {
  function getSeverityBadge(severity) {
    switch (severity) {
      case "CRITICAL":
        return <span className="badge badge-critical">CRITICAL</span>;
      case "HIGH":
        return <span className="badge badge-high">HIGH</span>;
      case "MEDIUM":
        return <span className="badge badge-medium">MEDIUM</span>;
      case "LOW":
        return <span className="badge badge-low">LOW</span>;
      default:
        return <span className="badge">{severity}</span>;
    }
  }

  function getStatusBadge(status) {
    const formatted = status.replace(/_/g, " ");
    return <span className={`status-badge ${status}`}>{formatted}</span>;
  }

  if (!cases || cases.length === 0) {
    return (
      <div className="table-card" style={{ padding: "48px 24px", textAlign: "center" }}>
        <ShieldAlert size={40} style={{ color: "var(--inv-text-muted)", margin: "0 auto 12px" }} />
        <h3 style={{ margin: "0 0 8px", color: "#ffffff" }}>No matching cases found</h3>
        <p style={{ color: "var(--inv-text-muted)", fontSize: 13, margin: 0 }}>
          Try clearing your search query or adjusting your filters to locate relevant dossiers.
        </p>
      </div>
    );
  }

  return (
    <div className="table-card">
      <div className="table-wrapper">
        <table className="inv-table">
          <thead>
            <tr>
              <th>Case ID & Priority</th>
              <th>Incident & Category</th>
              <th>Victim / Origin</th>
              <th>Reported Loss</th>
              <th>Suspect Wallets</th>
              <th>Status</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {cases.map((c) => (
              <tr key={c.id}>
                {/* Case ID & Severity */}
                <td>
                  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                    <span style={{ fontWeight: 700, color: "#ffffff", fontFamily: "ui-monospace, monospace" }}>
                      {c.id}
                    </span>
                    <div>{getSeverityBadge(c.severity)}</div>
                  </div>
                </td>

                {/* Title & Category */}
                <td>
                  <div style={{ display: "flex", flexDirection: "column", gap: 3, maxWidth: 280 }}>
                    <span style={{ fontWeight: 600, color: "#ffffff", lineHeight: 1.3 }}>
                      {c.title}
                    </span>
                    <span style={{ fontSize: 11, color: "var(--inv-text-muted)" }}>
                      {c.category}
                    </span>
                  </div>
                </td>

                {/* Victim & Date */}
                <td>
                  <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                    <span style={{ color: "var(--inv-text-main)", fontWeight: 500 }}>
                      {c.victim.name}
                    </span>
                    <span style={{ fontSize: 11, color: "var(--inv-text-muted)", display: "flex", alignItems: "center", gap: 4 }}>
                      <Clock size={11} />
                      {c.reportedDate.slice(0, 10)}
                    </span>
                  </div>
                </td>

                {/* Loss */}
                <td>
                  <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                    <span style={{ fontWeight: 700, color: "var(--inv-yellow)" }}>
                      {c.victim.lossFiat}
                    </span>
                    <span style={{ fontSize: 11, color: "var(--inv-text-muted)" }}>
                      {c.victim.cryptoLoss}
                    </span>
                  </div>
                </td>

                {/* Suspect Wallets */}
                <td>
                  <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <span style={{ fontSize: 12, display: "flex", alignItems: "center", gap: 4 }}>
                      <Wallet size={12} style={{ color: "var(--inv-text-muted)" }} />
                      <strong>{c.wallets.length}</strong> Address{c.wallets.length > 1 ? "es" : ""} Flagged
                    </span>
                    <span style={{ fontSize: 11, color: "var(--inv-text-muted)" }}>
                      {c.wallets.map((w) => w.chain.split(" ")[0]).join(", ")}
                    </span>
                  </div>
                </td>

                {/* Status */}
                <td>{getStatusBadge(c.status)}</td>

                {/* Actions */}
                <td style={{ textAlign: "right" }}>
                  <div className="table-actions" style={{ justifyContent: "flex-end" }}>
                    <button
                      type="button"
                      className="action-btn primary"
                      onClick={() => onViewCase(c)}
                      title="Open complete case dossier"
                    >
                      <span>Review Dossier</span>
                      <ExternalLink size={13} />
                    </button>

                    <button
                      type="button"
                      className="action-btn"
                      onClick={() => onOpenStatusModal(c)}
                      title="Update case status and notes"
                    >
                      <Edit3 size={13} />
                      <span>Status</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination Bar */}
      <div className="pagination-bar">
        <span>
          Showing page <strong>{currentPage}</strong> of <strong>{totalPages}</strong> ({totalCount} total dossiers)
        </span>

        <div className="pagination-controls">
          <button
            type="button"
            className="page-btn"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1)}
            aria-label="Previous page"
          >
            <ChevronLeft size={14} />
          </button>

          <span style={{ padding: "0 6px", fontWeight: 600 }}>{currentPage}</span>

          <button
            type="button"
            className="page-btn"
            disabled={currentPage >= totalPages}
            onClick={() => onPageChange(currentPage + 1)}
            aria-label="Next page"
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

