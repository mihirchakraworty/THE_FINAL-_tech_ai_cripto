import {
  FileSpreadsheet,
  History,
  LogOut,
  Layers,
} from "lucide-react";

export default function InvestigatorNavbar({
  activeTab,
  onSelectTab,
  onExit,
  caseCount = 0,
  officerName = "Inspector K. Vance",
}) {
  return (
    <header className="inv-header">
      <div className="inv-header-inner">
        <div className="inv-header-top">
          <div className="inv-brand" onClick={() => onSelectTab("cases")}>
            <div className="inv-brand-icon">
              <span>◆</span>
            </div>
            <div>
              <div className="inv-brand-title">
                CRYPTOSEC FORENSICS
                <span className="inv-brand-unit">MODULE 6</span>
              </div>
            </div>
          </div>

          <div className="inv-header-actions">
            <div className="officer-badge">
              <span className="officer-indicator" />
              <span>{officerName}</span>
            </div>

            <button
              type="button"
              className="exit-btn"
              onClick={onExit}
              title="Return to Public Portal / Login Page"
            >
              <LogOut size={15} />
              <span>Exit Portal</span>
            </button>
          </div>
        </div>

        <nav className="inv-tabs">
          <button
            type="button"
            className={`inv-tab ${activeTab === "cases" ? "active" : ""}`}
            onClick={() => onSelectTab("cases")}
          >
            <FileSpreadsheet size={16} />
            <span>Active Case Dossiers</span>
            <span className="inv-tab-pill">{caseCount}</span>
          </button>

          <button
            type="button"
            className={`inv-tab ${activeTab === "audit" ? "active" : ""}`}
            onClick={() => onSelectTab("audit")}
          >
            <History size={16} />
            <span>Forensic Audit Trail</span>
          </button>

          <button
            type="button"
            className={`inv-tab ${activeTab === "analytics" ? "active" : ""}`}
            onClick={() => onSelectTab("analytics")}
          >
            <Layers size={16} />
            <span>Exchange & Intel Telemetry</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
