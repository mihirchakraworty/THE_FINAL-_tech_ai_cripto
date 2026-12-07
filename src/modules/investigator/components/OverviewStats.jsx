import {
  ShieldAlert,
  DollarSign,
  Building2,
  Lock,
  CheckCircle2,
} from "lucide-react";

export default function OverviewStats({ stats }) {
  if (!stats) return null;

  return (
    <div className="stats-grid">
      <div className="stat-card">
        <div className="stat-header">
          <span className="stat-title">Active Investigations</span>
          <div className="stat-icon-wrapper yellow">
            <ShieldAlert size={18} />
          </div>
        </div>
        <div className="stat-value">{stats.activeInvestigations || 0}</div>
        <div className="stat-subtitle">
          <span style={{ color: "#f6465d", fontWeight: 600 }}>
            {stats.criticalCases || 0} Critical Severity
          </span>
          <span>• {stats.underReview || 0} In Review</span>
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-header">
          <span className="stat-title">Flagged Stolen Value</span>
          <div className="stat-icon-wrapper red">
            <DollarSign size={18} />
          </div>
        </div>
        <div className="stat-value">{stats.estimatedLossUsd || "$0.00"}</div>
        <div className="stat-subtitle">
          Across {stats.totalCases || 0} registered crime reports
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-header">
          <span className="stat-title">Exchange Match Signals</span>
          <div className="stat-icon-wrapper blue">
            <Building2 size={18} />
          </div>
        </div>
        <div className="stat-value">{stats.exchangeMatchesFound || 0}</div>
        <div className="stat-subtitle">
          Binance, OKX, Kraken CEX deposit traces
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-header">
          <span className="stat-title">Asset Freeze Orders</span>
          <div className="stat-icon-wrapper orange">
            <Lock size={18} />
          </div>
        </div>
        <div className="stat-value">{stats.freezeActions || 0}</div>
        <div className="stat-subtitle">
          Active legal restraint notices issued
        </div>
      </div>

      <div className="stat-card">
        <div className="stat-header">
          <span className="stat-title">Solved / Resolved</span>
          <div className="stat-icon-wrapper green">
            <CheckCircle2 size={18} />
          </div>
        </div>
        <div className="stat-value">{stats.resolved || 0}</div>
        <div className="stat-subtitle">
          Successfully mitigated or finalized
        </div>
      </div>
    </div>
  );
}

