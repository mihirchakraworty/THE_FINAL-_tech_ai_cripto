import { useMemo, useState } from "react";
import {
  ArrowLeftRight,
  ArrowUpRight,
  CircleDot,
  FileWarning,
  Gauge,
  Search,
  ShieldAlert,
  Wallet,
} from "lucide-react";
import "./WalletTracing.css";

const nodes = [
  { id: "W-01", address: "0x71C9...92A1", label: "Reported wallet", x: 50, y: 48, kind: "danger", amount: "$12,450", network: "Ethereum" },
  { id: "W-02", address: "0xE42A...1B88", label: "Intermediate wallet", x: 27, y: 25, kind: "normal", amount: "$8,200", network: "Ethereum" },
  { id: "W-03", address: "0x99F1...4C10", label: "Mixer interaction", x: 75, y: 22, kind: "warning", amount: "$4,250", network: "Ethereum" },
  { id: "W-04", address: "0xA91D...3F20", label: "Exchange endpoint", x: 18, y: 75, kind: "exchange", amount: "$5,100", network: "Ethereum" },
  { id: "W-05", address: "0xB11C...A8D2", label: "Linked wallet", x: 78, y: 72, kind: "normal", amount: "$3,700", network: "Arbitrum" },
  { id: "W-06", address: "0xC22E...90F1", label: "Possible cash-out", x: 50, y: 88, kind: "exchange", amount: "$2,800", network: "Ethereum" },
];

const edges = [
  [0, 1],
  [0, 2],
  [1, 3],
  [2, 4],
  [4, 5],
  [3, 5],
  [1, 2],
];

const filterOptions = [
  { id: "all", label: "All nodes" },
  { id: "danger", label: "High risk" },
  { id: "warning", label: "Mixers" },
  { id: "exchange", label: "Exchanges" },
];

export default function WalletTracing() {
  const [query, setQuery] = useState("");
  const [kindFilter, setKindFilter] = useState("all");
  const [selected, setSelected] = useState("W-01");

  const visible = useMemo(
    () =>
      nodes.filter((n) => {
        const matchesQuery = `${n.id} ${n.label} ${n.address}`
          .toLowerCase()
          .includes(query.toLowerCase());
        const matchesKind = kindFilter === "all" || n.kind === kindFilter;
        return matchesQuery && matchesKind;
      }),
    [query, kindFilter]
  );

  const active = nodes.find((n) => n.id === selected) || nodes[0];
  const activeIdx = nodes.findIndex((n) => n.id === active.id);
  const connectionCount = edges.filter((e) => e.includes(activeIdx)).length;

  return (
    <main className="trace-page">
      <header className="trace-header">
        <div>
          <span className="trace-kicker">CRYPTOTRACE / WALLET INVESTIGATION</span>
          <h1>Wallet tracing &amp; visualization</h1>
          <p>
            Explore connected wallets, mixer hops, transfer paths, and
            centralized exchange endpoints.
          </p>
        </div>

        <div className="trace-toolbar">
          <div className="trace-filter-pills" role="group" aria-label="Node type filter">
            {filterOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                className={kindFilter === opt.id ? "active" : ""}
                onClick={() => setKindFilter(opt.id)}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <label className="trace-search">
            <Search size={16} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter by ID, label, or 0x..."
            />
          </label>
        </div>
      </header>

      <section className="trace-stats">
        <div>
          <Wallet />
          <span>Visible wallets</span>
          <strong>{visible.length}</strong>
        </div>
        <div>
          <ArrowLeftRight />
          <span>Transfer paths</span>
          <strong>{edges.length}</strong>
        </div>
        <div>
          <ShieldAlert />
          <span>Flagged endpoints</span>
          <strong>2</strong>
        </div>
      </section>

      <section className="trace-layout">
        <div className="trace-canvas">
          <div className="canvas-label">
            <CircleDot size={15} /> TRANSACTION NETWORK <span>DEMO DATA</span>
          </div>

          <div className="trace-canvas-legend" aria-hidden="true">
            <span><i className="dot danger" />Reported</span>
            <span><i className="dot warning" />Mixer</span>
            <span><i className="dot exchange" />Exchange</span>
            <span><i className="dot normal" />Connected</span>
          </div>

          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="trace-lines">
            {edges.map(([a, b], i) => (
              <line
                key={i}
                x1={nodes[a].x}
                y1={nodes[a].y}
                x2={nodes[b].x}
                y2={nodes[b].y}
                className={
                  a === activeIdx || b === activeIdx
                    ? "trace-line highlighted"
                    : "trace-line"
                }
              />
            ))}
          </svg>

          {visible.map((n) => (
            <button
              key={n.id}
              type="button"
              className={`trace-node ${n.kind} ${selected === n.id ? "selected" : ""}`}
              style={{ left: `${n.x}%`, top: `${n.y}%` }}
              onClick={() => setSelected(n.id)}
            >
              <span className="node-core" />
              <strong>{n.id}</strong>
              <small>{n.label}</small>
            </button>
          ))}
        </div>

        <aside className="trace-detail">
          <span className="trace-kicker">SELECTED WALLET</span>
          <h2>{active.id}</h2>
          <p>{active.label}</p>

          <div className={`trace-risk ${active.kind}`}>
            {active.kind === "danger"
              ? "High risk"
              : active.kind === "warning"
              ? "Review required"
              : active.kind === "exchange"
              ? "Exchange endpoint"
              : "Connected wallet"}
          </div>

          <div className="trace-detail-row">
            <span>Address</span>
            <strong className="ws-mono">{active.address}</strong>
          </div>
          <div className="trace-detail-row">
            <span>Associated amount</span>
            <strong>{active.amount}</strong>
          </div>
          <div className="trace-detail-row">
            <span>Network</span>
            <strong>{active.network}</strong>
          </div>
          <div className="trace-detail-row">
            <span>Connections</span>
            <strong>{connectionCount}</strong>
          </div>

          <div className="trace-detail-actions">
            <a href="#/risk-analysis" className="trace-action-primary">
              <Gauge size={14} /> Run AI risk score <ArrowUpRight size={13} />
            </a>
            <a href="#/fraud-reporting" className="trace-action-secondary">
              <FileWarning size={14} /> File fraud report
            </a>
          </div>

          <p className="trace-note">
            Illustrative graph for investigation workflow. Validate all addresses
            against authoritative blockchain records before taking action.
          </p>
        </aside>
      </section>
    </main>
  );
}
