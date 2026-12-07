import { useState, useEffect, useCallback } from "react";
import {
  AlertTriangle,
  RotateCcw,
  CheckCircle,
  Building2,
  Shield,
  Layers,
  ArrowRight,
  TrendingUp,
} from "lucide-react";

import "../styles/investigator.css";
import { investigatorService } from "../services/investigatorService.js";
import InvestigatorNavbar from "../components/InvestigatorNavbar.jsx";
import OverviewStats from "../components/OverviewStats.jsx";
import CaseFilterBar from "../components/CaseFilterBar.jsx";
import CaseTable from "../components/CaseTable.jsx";
import CaseDetailModal from "../components/CaseDetailModal.jsx";
import StatusUpdateModal from "../components/StatusUpdateModal.jsx";
import AuditLogView from "../components/AuditLogView.jsx";

export default function InvestigatorDashboard({ onExit }) {
  // Navigation tab: "cases" | "audit" | "analytics"
  const [activeTab, setActiveTab] = useState("cases");

  // Filter state
  const [filters, setFilters] = useState({
    search: "",
    status: "ALL",
    severity: "ALL",
    category: "All Categories",
  });

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalMatches, setTotalMatches] = useState(0);

  // Data states
  const [cases, setCases] = useState([]);
  const [stats, setStats] = useState(null);
  const [selectedCase, setSelectedCase] = useState(null);
  const [statusModalCase, setStatusModalCase] = useState(null);

  // Audit Log states
  const [auditLogs, setAuditLogs] = useState([]);
  const [auditActionFilter, setAuditActionFilter] = useState("ALL");
  const [auditSearchQuery, setAuditSearchQuery] = useState("");

  // Toast feedback
  const [toastMessage, setToastMessage] = useState("");
  const [backendError, setBackendError] = useState(null);

  function showToast(msg) {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage("");
    }, 3500);
  }

  // Load cases based on filters and pagination
  useEffect(() => {
    let active = true;
    investigatorService
      .getCases({
        search: filters.search,
        status: filters.status,
        severity: filters.severity,
        category: filters.category,
        page: currentPage,
        limit: 8,
      })
      .then((res) => {
        if (active) {
          setCases(res.cases);
          setTotalPages(res.totalPages);
          setTotalMatches(res.totalCount);
          setBackendError(null);
        }
      })
      .catch((err) => {
        if (active) {
          console.error("Failed to load cases:", err);
          setBackendError(err.message);
        }
      });

    return () => {
      active = false;
    };
  }, [filters, currentPage]);

  // Load dashboard stats
  useEffect(() => {
    let active = true;
    investigatorService
      .getDashboardStats()
      .then((st) => {
        if (active) {
          setStats(st);
          setBackendError(null);
        }
      })
      .catch((err) => {
        if (active) {
          console.error("Failed to load stats:", err);
          setBackendError(err.message);
        }
      });

    return () => {
      active = false;
    };
  }, []);

  // Load audit logs when on audit tab or audit filters change
  useEffect(() => {
    if (activeTab !== "audit") return;
    let active = true;
    investigatorService
      .getAuditLogs({
        actionType: auditActionFilter,
        searchQuery: auditSearchQuery,
      })
      .then((logs) => {
        if (active) {
          setAuditLogs(logs);
          setBackendError(null);
        }
      })
      .catch((err) => {
        if (active) {
          console.error("Failed to load audit logs:", err);
          setBackendError(err.message);
        }
      });

    return () => {
      active = false;
    };
  }, [activeTab, auditActionFilter, auditSearchQuery]);

  // Refresh helper for mutations
  const refreshData = useCallback(async () => {
    try {
      const [caseRes, statRes, logRes] = await Promise.all([
        investigatorService.getCases({
          search: filters.search,
          status: filters.status,
          severity: filters.severity,
          category: filters.category,
          page: currentPage,
          limit: 8,
        }),
        investigatorService.getDashboardStats(),
        investigatorService.getAuditLogs({
          actionType: auditActionFilter,
          searchQuery: auditSearchQuery,
        }),
      ]);
      setCases(caseRes.cases);
      setTotalPages(caseRes.totalPages);
      setTotalMatches(caseRes.totalCount);
      setStats(statRes);
      setAuditLogs(logRes);
      setBackendError(null);
    } catch (err) {
      console.error("Failed to refresh data:", err);
      setBackendError(err.message);
    }
  }, [filters, currentPage, auditActionFilter, auditSearchQuery]);

  // Handler for filter changes
  function handleFilterChange(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setCurrentPage(1);
  }

  function handleResetFilters() {
    setFilters({
      search: "",
      status: "ALL",
      severity: "ALL",
      category: "All Categories",
    });
    setCurrentPage(1);
  }

  // Handle case selection / details
  async function handleOpenCaseDossier(caseObj) {
    try {
      const freshCase = await investigatorService.getCaseById(caseObj.id);
      setSelectedCase(freshCase);
    } catch {
      setSelectedCase(caseObj);
    }
  }

  // Handle status update submission
  async function handleStatusSubmit(caseId, newStatus, reason, officer) {
    try {
      const { updatedCase } = await investigatorService.updateCaseStatus(
        caseId,
        newStatus,
        reason,
        officer
      );
      showToast(`Case ${caseId} status updated to ${newStatus.replace(/_/g, " ")}.`);
      // Refresh current views
      refreshData();
      if (selectedCase && selectedCase.id === caseId) {
        setSelectedCase(updatedCase);
      }
    } catch (err) {
      alert("Error updating status: " + err.message);
    }
  }

  // Handle evidence verdict
  async function handleEvidenceVerdict(evidenceId, verdict, justification) {
    if (!selectedCase) return;
    try {
      const { updatedCase } = await investigatorService.updateEvidenceVerdict(
        selectedCase.id,
        evidenceId,
        verdict,
        justification,
        selectedCase.assignedOfficer
      );
      setSelectedCase(updatedCase);
      showToast(`Evidence ${evidenceId} verdict recorded as ${verdict}.`);
      refreshData();
    } catch (err) {
      alert("Error saving evidence verdict: " + err.message);
    }
  }

  // Handle freeze request
  async function handleFreezeRequest(walletAddress, exchangeName) {
    if (!selectedCase) return;
    try {
      const { updatedCase, refId } = await investigatorService.submitExchangeFreeze(
        selectedCase.id,
        walletAddress,
        exchangeName,
        selectedCase.assignedOfficer
      );
      setSelectedCase(updatedCase);
      showToast(`Emergency freeze notice transmitted to ${exchangeName} (Ref: ${refId}).`);
      refreshData();
    } catch (err) {
      alert("Error requesting freeze: " + err.message);
    }
  }

  // Quick jump from audit log to case
  async function handleJumpToCase(caseId) {
    try {
      const caseItem = await investigatorService.getCaseById(caseId);
      setSelectedCase(caseItem);
    } catch (err) {
      console.error(err);
    }
  }

  // Reset to default demo data
  async function handleResetDemoData() {
    if (window.confirm("Reset all cases, evidence verdicts, and audit logs to initial demo state?")) {
      try {
        await investigatorService.resetToDefault();
        await refreshData();
        setSelectedCase(null);
        showToast("Forensic demo database restored to clean initial state.");
      } catch (err) {
        alert("Failed to reset demo state: " + err.message);
      }
    }
  }

  return (
    <div className="investigator-module">
      {/* Top Demo Intelligence Disclaimer Banner */}
      <div className="demo-banner">
        <div className="demo-banner-inner">
          <div className="demo-banner-content">
            <span className="demo-banner-tag">DEMO ENVIRONMENT</span>
            <AlertTriangle size={14} />
            <span>
              MODULE 6 — INVESTIGATOR DESK. All blockchain traces, wallet balances, and exchange matches are simulated demo data.
            </span>
          </div>

          <button
            type="button"
            className="demo-banner-action"
            onClick={handleResetDemoData}
            title="Reset demo data back to clean state"
          >
            <RotateCcw size={11} style={{ display: "inline", marginRight: 4 }} />
            Reset Demo Data
          </button>
        </div>
      </div>

      {/* Backend Connection Warning if Offline */}
      {backendError && (
        <div
          className="backend-error-banner"
          style={{
            background: "rgba(246, 70, 93, 0.15)",
            borderBottom: "1px solid rgba(246, 70, 93, 0.35)",
            padding: "8px 24px",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: "12px",
            color: "#fca5a5",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <AlertTriangle size={14} style={{ color: "var(--inv-red)" }} />
            <span>
              <strong>Backend Notice:</strong> {backendError}
            </span>
          </div>
          <button
            type="button"
            onClick={refreshData}
            style={{
              background: "rgba(246, 70, 93, 0.2)",
              border: "1px solid rgba(246, 70, 93, 0.5)",
              color: "#ffffff",
              padding: "3px 10px",
              borderRadius: "4px",
              cursor: "pointer",
              fontSize: "11px",
              fontWeight: 600,
            }}
          >
            Retry Connection
          </button>
        </div>
      )}

      {/* Main Navbar */}
      <InvestigatorNavbar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        onExit={onExit}
        caseCount={totalMatches}
      />

      {/* Main Content Body */}
      <main className="inv-container">
        {activeTab === "cases" && (
          <>
            {/* High-level stats */}
            <OverviewStats stats={stats} />

            {/* Filter and search bar */}
            <CaseFilterBar
              filters={filters}
              onFilterChange={handleFilterChange}
              onReset={handleResetFilters}
              totalMatches={totalMatches}
            />

            {/* Main Case Dossiers Table */}
            <CaseTable
              cases={cases}
              onViewCase={handleOpenCaseDossier}
              onOpenStatusModal={setStatusModalCase}
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              totalCount={totalMatches}
            />
          </>
        )}

        {activeTab === "audit" && (
          <AuditLogView
            logs={auditLogs}
            actionFilter={auditActionFilter}
            searchQuery={auditSearchQuery}
            onActionFilterChange={setAuditActionFilter}
            onSearchChange={setAuditSearchQuery}
            onSelectCase={handleJumpToCase}
          />
        )}

        {activeTab === "analytics" && (
          <div>
            <div className="stats-grid" style={{ marginBottom: 20 }}>
              <div className="stat-card">
                <div className="stat-header">
                  <span className="stat-title">Top Targeted Blockchain</span>
                  <div className="stat-icon-wrapper yellow">
                    <Layers size={18} />
                  </div>
                </div>
                <div className="stat-value">TRON & Ethereum</div>
                <div className="stat-subtitle">68% of fraudulent USDT outflows</div>
              </div>

              <div className="stat-card">
                <div className="stat-header">
                  <span className="stat-title">Primary Inflow Destination</span>
                  <div className="stat-icon-wrapper blue">
                    <Building2 size={18} />
                  </div>
                </div>
                <div className="stat-value">Binance & OKX</div>
                <div className="stat-subtitle">Direct deposit sub-account matches</div>
              </div>

              <div className="stat-card">
                <div className="stat-header">
                  <span className="stat-title">Average Time to Freeze</span>
                  <div className="stat-icon-wrapper green">
                    <TrendingUp size={18} />
                  </div>
                </div>
                <div className="stat-value">1.4 Hours</div>
                <div className="stat-subtitle">From intake verification to CEX notice</div>
              </div>
            </div>

            <div className="table-card" style={{ padding: 24 }}>
              <h3 style={{ margin: "0 0 12px", color: "#ffffff", display: "flex", alignItems: "center", gap: 8 }}>
                <Shield size={18} style={{ color: "var(--inv-yellow)" }} />
                <span>Simulated Exchange Intelligence Desk Information</span>
              </h3>
              <p style={{ color: "var(--inv-text-muted)", fontSize: 13, lineHeight: 1.6, maxWidth: 800 }}>
                This panel simulates the inter-agency exchange coordination desk. When investigators flag suspect wallets,
                heuristic clustering matches on-chain deposit addresses against recognized CEX hot wallet clusters (e.g. Binance, OKX, Kraken).
                Transmitting a freeze notice simulates dispatching automated legal requests via the exchange compliance API hook.
              </p>

              <div style={{ marginTop: 20 }}>
                <button
                  type="button"
                  className="action-btn primary"
                  onClick={() => setActiveTab("cases")}
                >
                  <span>Return to Active Cases Table</span>
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Case Detail Dossier Modal */}
      {selectedCase && (
        <CaseDetailModal
          caseObj={selectedCase}
          onClose={() => setSelectedCase(null)}
          onOpenStatusModal={(c) => setStatusModalCase(c)}
          onVerdictSubmit={handleEvidenceVerdict}
          onFreezeRequest={handleFreezeRequest}
        />
      )}

      {/* Case Status Update Modal */}
      {statusModalCase && (
        <StatusUpdateModal
          caseObj={statusModalCase}
          onClose={() => setStatusModalCase(null)}
          onSubmitStatus={handleStatusSubmit}
        />
      )}

      {/* Toast Notification */}
      {toastMessage && (
        <div className="inv-toast">
          <CheckCircle size={16} style={{ color: "var(--inv-green)" }} />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
