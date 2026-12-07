import { Search, RotateCcw, Filter } from "lucide-react";
import {
  CASE_STATUSES,
  CASE_SEVERITIES,
  CASE_CATEGORIES,
} from "../data/mockData.js";

export default function CaseFilterBar({
  filters,
  onFilterChange,
  onReset,
  totalMatches = 0,
}) {
  const hasActiveFilters =
    Boolean(filters.search) ||
    filters.status !== "ALL" ||
    filters.severity !== "ALL" ||
    filters.category !== "All Categories";

  return (
    <div className="filter-card">
      <div className="filter-main-row">
        <div className="search-box">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search by Case ID, victim name, suspect wallet address, or tag..."
            value={filters.search}
            onChange={(e) => onFilterChange("search", e.target.value)}
          />
        </div>

        <select
          className="filter-select"
          value={filters.status}
          onChange={(e) => onFilterChange("status", e.target.value)}
          aria-label="Filter by case status"
        >
          {CASE_STATUSES.map((st) => (
            <option key={st.value} value={st.value}>
              {st.label}
            </option>
          ))}
        </select>

        <select
          className="filter-select"
          value={filters.severity}
          onChange={(e) => onFilterChange("severity", e.target.value)}
          aria-label="Filter by severity level"
        >
          {CASE_SEVERITIES.map((sv) => (
            <option key={sv.value} value={sv.value}>
              {sv.label}
            </option>
          ))}
        </select>

        <select
          className="filter-select"
          value={filters.category}
          onChange={(e) => onFilterChange("category", e.target.value)}
          aria-label="Filter by crime category"
        >
          {CASE_CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        {hasActiveFilters && (
          <button
            type="button"
            className="reset-btn"
            onClick={onReset}
            title="Reset all filters"
          >
            <RotateCcw size={13} />
            <span>Reset Filters</span>
          </button>
        )}
      </div>

      <div className="filter-footer-info">
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <Filter size={13} />
          <span>
            Displaying <strong>{totalMatches}</strong> filtered case dossiers
          </span>
        </div>
        <span>Data verified against local forensic ledger cache</span>
      </div>
    </div>
  );
}

