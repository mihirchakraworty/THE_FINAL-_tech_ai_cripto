import { useState } from "react";
import {
  AlertCircle,
  ArrowDownLeft,
  ArrowLeftRight,
  ArrowUpRight,
  CircleDot,
  Download,
  FileWarning,
  Gauge,
  Hash,
  Loader2,
  Search,
  ShieldAlert,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import "./WalletTracing.css";
import { forensicsService } from "./services/forensicsService";

const NETWORKS = [
  { id: "ethereum", label: "Ethereum (ETH)" },
  { id: "bitcoin", label: "Bitcoin (BTC)" },
  { id: "bnb", label: "BNB Chain (BNB)" },
  { id: "polygon", label: "Polygon (MATIC)" },
];

const INITIAL_WALLET_RESULT = {
  address: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
  network: "Ethereum",
  networkId: "ethereum",
  symbol: "ETH",
  balance: "1.8420 ETH",
  dataSource: "SIMULATED_DEMO",
  provider: "CryptoTrace Simulated Forensics Dataset (No live API key configured)",
  addressAttribution: {
    address: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
    isKnownExchange: false,
    exchange: null,
    exchangeLabel: "Unknown / Unattributed Wallet",
    isFlagged: true,
    flaggedTag: "Phishing Liquidity Drainer",
    flaggedSource: "CryptoTrace Seeded Watchlist (CASE-2026-8901)",
  },
  connectedExchanges: [
    {
      address: "0x3f5CE5FBFe3E9af3971dD833D26bA9b5C936f0bE",
      isKnownExchange: true,
      exchange: "Binance",
      exchangeLabel: "Binance Hot Wallet 1",
    },
    {
      address: "0x71660c4005BA85c37ccec55d0C4493E66Fe775d3",
      isKnownExchange: true,
      exchange: "Coinbase",
      exchangeLabel: "Coinbase Hot Wallet 1",
    },
  ],
  transactions: [
    {
      txHash: "0x9f2a1c4b7e8d0123456789abcdef0123456789abcdef0123456789abcdef1101",
      direction: "incoming",
      from: "0x1111111254fb6c44bac0bed2854e76f90643097d",
      to: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
      amount: "4.2500 ETH",
      timestamp: "2026-12-07 11:40 UTC",
      status: "Confirmed",
    },
    {
      txHash: "0x8e1b0a3c6d7f9012345678abcdef9012345678abcdef9012345678abcdef2202",
      direction: "outgoing",
      from: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
      to: "0x3f5CE5FBFe3E9af3971dD833D26bA9b5C936f0bE",
      amount: "2.1000 ETH",
      timestamp: "2026-12-07 12:05 UTC",
      status: "Confirmed",
    },
    {
      txHash: "0x7d0a9f2b5c6e8901234567abcdef8901234567abcdef8901234567abcdef3303",
      direction: "outgoing",
      from: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
      to: "0x71660c4005BA85c37ccec55d0C4493E66Fe775d3",
      amount: "1.4000 ETH",
      timestamp: "2026-12-07 13:15 UTC",
      status: "Confirmed",
    },
  ],
  risk: {
    riskScore: 85,
    riskLevel: "Critical",
    reasons: [
      {
        rule: "Watchlist Match",
        points: 45,
        severity: "high",
        detail: "Target address matches flagged entity: Phishing Liquidity Drainer.",
      },
      {
        rule: "Flagged Counterparty Exposure",
        points: 25,
        severity: "high",
        detail: "Direct transfers detected with 1 flagged wallet.",
      },
      {
        rule: "High-Value Movement",
        points: 10,
        severity: "medium",
        detail: "Transfers exceed the 1.5 native-unit review threshold.",
      },
      {
        rule: "Centralized Exchange Exit Link",
        points: 5,
        severity: "low",
        detail: "Funds interact with attributed exchange wallet(s): Binance, Coinbase.",
      },
    ],
  },
  graph: {
    nodes: [
      { id: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e", shortLabel: "0x742d...f44e", kind: "danger", x: 50, y: 50, flaggedTag: "Phishing Liquidity Drainer" },
      { id: "0x1111111254fb6c44bac0bed2854e76f90643097d", shortLabel: "0x1111...097d", kind: "danger", x: 22, y: 24, flaggedTag: "Scam Aggregation Router" },
      { id: "0x3f5CE5FBFe3E9af3971dD833D26bA9b5C936f0bE", shortLabel: "0x3f5C...0bE", kind: "exchange", x: 78, y: 22, exchange: "Binance" },
      { id: "0x71660c4005BA85c37ccec55d0C4493E66Fe775d3", shortLabel: "0x7166...75d3", kind: "exchange", x: 80, y: 74, exchange: "Coinbase" },
    ],
    edges: [
      { from: "0x1111111254fb6c44bac0bed2854e76f90643097d", to: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e", amount: "4.2500 ETH", suspicious: true },
      { from: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e", to: "0x3f5CE5FBFe3E9af3971dD833D26bA9b5C936f0bE", amount: "2.1000 ETH", suspicious: true },
      { from: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e", to: "0x71660c4005BA85c37ccec55d0C4493E66Fe775d3", amount: "1.4000 ETH", suspicious: false },
    ],
  },
};

export default function WalletTracing() {
  const [mode, setMode] = useState("wallet"); // "wallet" | "tx"
  const [network, setNetwork] = useState("ethereum");
  const [inputVal, setInputVal] = useState(INITIAL_WALLET_RESULT.address);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [walletResult, setWalletResult] = useState(INITIAL_WALLET_RESULT);
  const [txResult, setTxResult] = useState(null);
  const [selectedNodeId, setSelectedNodeId] = useState(INITIAL_WALLET_RESULT.address);
  const [pdfLoading, setPdfLoading] = useState(false);

  async function runInvestigation(targetValue, targetNetwork, targetMode) {
    setError("");
    setLoading(true);
    try {
      if (targetMode === "wallet") {
        const data = await forensicsService.investigateWallet(targetValue, targetNetwork);
        setWalletResult(data);
        setTxResult(null);
        setSelectedNodeId(data.address);
      } else {
        const data = await forensicsService.investigateTransaction(targetValue, targetNetwork);
        setTxResult(data);
      }
    } catch (err) {
      setError(err.message || "Investigation failed.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    runInvestigation(inputVal, network, mode);
  }

  function loadPreset(presetMode, presetNet, presetVal) {
    setMode(presetMode);
    setNetwork(presetNet);
    setInputVal(presetVal);
    runInvestigation(presetVal, presetNet, presetMode);
  }

  async function handleDownloadPdf() {
    setPdfLoading(true);
    try {
      await forensicsService.downloadPdfReport({
        address: walletResult.address,
        network: walletResult.network,
        balance: walletResult.balance,
        riskScore: walletResult.risk?.riskScore ?? 0,
        riskLevel: walletResult.risk?.riskLevel ?? "Low",
        dataSource: walletResult.dataSource,
        reasons: walletResult.risk?.reasons || [],
        connectedExchanges: walletResult.connectedExchanges || [],
        transactions: walletResult.transactions || [],
      });
    } catch (err) {
      setError(err.message || "Could not download PDF report.");
    } finally {
      setPdfLoading(false);
    }
  }

  const nodes = walletResult.graph?.nodes || [];
  const edges = walletResult.graph?.edges || [];
  const activeNode = nodes.find((n) => n.id === selectedNodeId) || nodes[0];

  return (
    <main className="trace-page">
      <header className="trace-header">
        <div>
          <span className="trace-kicker">CRYPTOTRACE / MULTI-CHAIN FORENSICS</span>
          <h1>Wallet &amp; transaction investigation</h1>
          <p>
            Validate addresses or TX hashes across Bitcoin, Ethereum, BNB Chain,
            and Polygon with exchange attribution and transparent risk scoring.
          </p>
        </div>

        <div className="trace-toolbar">
          <div className="trace-filter-pills" role="tablist" aria-label="Investigation mode">
            <button
              type="button"
              role="tab"
              aria-selected={mode === "wallet"}
              className={mode === "wallet" ? "active" : ""}
              onClick={() => {
                setMode("wallet");
                setError("");
              }}
            >
              <Wallet size={13} /> Wallet Address
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === "tx"}
              className={mode === "tx" ? "active" : ""}
              onClick={() => {
                setMode("tx");
                setError("");
              }}
            >
              <Hash size={13} /> TX Hash
            </button>
          </div>

          <button
            type="button"
            className="ws-primary"
            onClick={handleDownloadPdf}
            disabled={pdfLoading}
          >
            {pdfLoading ? <Loader2 size={14} className="ct-spin" /> : <Download size={14} />}
            Download PDF Report
          </button>
        </div>
      </header>

      {/* Search & Network Selection Bar */}
      <form className="ws-panel trace-query-panel" onSubmit={handleSubmit}>
        <div className="trace-query-row">
          <select
            value={network}
            onChange={(e) => setNetwork(e.target.value)}
            aria-label="Select blockchain network"
            className="trace-network-select"
          >
            {NETWORKS.map((n) => (
              <option key={n.id} value={n.id}>
                {n.label}
              </option>
            ))}
          </select>

          <label className="trace-search trace-search-grow">
            <Search size={16} />
            <input
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder={
                mode === "wallet"
                  ? "Enter wallet address (0x... or bc1...)"
                  : "Enter transaction hash (0x... or 64 hex chars)"
              }
            />
          </label>

          <button type="submit" className="ws-primary" disabled={loading}>
            {loading ? <Loader2 size={14} className="ct-spin" /> : <Search size={14} />}
            {loading ? "Analyzing..." : "Investigate"}
          </button>
        </div>

        <div className="trace-presets">
          <span>Demo scenarios:</span>
          <button
            type="button"
            onClick={() =>
              loadPreset("wallet", "ethereum", "0x742d35Cc6634C0532925a3b844Bc454e4438f44e")
            }
          >
            ETH Flagged Wallet
          </button>
          <button
            type="button"
            onClick={() =>
              loadPreset("wallet", "bitcoin", "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh")
            }
          >
            BTC Ransomware Wallet
          </button>
          <button
            type="button"
            onClick={() =>
              loadPreset(
                "tx",
                "ethereum",
                "0x9f2a1c4b7e8d0123456789abcdef0123456789abcdef0123456789abcdef1101"
              )
            }
          >
            ETH TX Hash
          </button>
          <button
            type="button"
            onClick={() =>
              loadPreset(
                "tx",
                "bitcoin",
                "a1b2c3d4e5f678901234567890abcdef1234567890abcdef1234567890abcdef"
              )
            }
          >
            BTC TX Hash
          </button>
        </div>

        {error && (
          <div className="trace-error-banner" role="alert">
            <AlertCircle size={15} /> {error}
          </div>
        )}
      </form>

      {/* Transaction Hash Investigation Result */}
      {mode === "tx" && txResult && (
        <section className="ws-panel" aria-label="Transaction hash details">
          <div className="ws-panel-head">
            <div>
              <h2>Transaction Hash Investigation</h2>
              <p className="ws-mono">{txResult.txHash}</p>
            </div>
            <span className="ws-badge">
              {txResult.dataSource === "LIVE_BLOCKCHAIN_API" ? "LIVE API" : "SIMULATED DEMO"}
            </span>
          </div>

          <div className="trace-stats">
            <div>
              <ArrowUpRight />
              <span>Sender</span>
              <strong className="ws-mono" style={{ fontSize: "13px" }}>{txResult.sender}</strong>
            </div>
            <div>
              <ArrowDownLeft />
              <span>Receiver</span>
              <strong className="ws-mono" style={{ fontSize: "13px" }}>{txResult.receiver}</strong>
            </div>
            <div>
              <ShieldCheck />
              <span>Amount &amp; Status</span>
              <strong style={{ fontSize: "16px" }}>
                {txResult.amount} · {txResult.status}
              </strong>
            </div>
          </div>

          <div className="trace-tx-meta">
            <span>Network: <b>{txResult.network}</b></span>
            <span>Block: <b>{txResult.blockNumber}</b></span>
            <span>Fee: <b>{txResult.fee}</b></span>
            <span>Timestamp: <b>{txResult.timestamp}</b></span>
          </div>

          <div className="trace-connected-list">
            <h3>Connected Wallets &amp; Attribution</h3>
            {txResult.connectedWallets.map((w) => (
              <div key={w.address} className="trace-detail-row">
                <span className="ws-mono">{w.address}</span>
                <strong>
                  {w.isKnownExchange
                    ? `Exchange: ${w.exchangeLabel}`
                    : w.isFlagged
                    ? `Flagged: ${w.flaggedTag}`
                    : "Unknown / Unattributed Wallet"}
                </strong>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Wallet Investigation Summary + Money Flow + Risk Explanation */}
      <section className="trace-stats">
        <div>
          <Wallet />
          <span>Balance ({walletResult.network})</span>
          <strong>{walletResult.balance}</strong>
        </div>
        <div>
          <ArrowLeftRight />
          <span>Transactions</span>
          <strong>{walletResult.transactions?.length || 0}</strong>
        </div>
        <div>
          <ShieldAlert />
          <span>Risk Score ({walletResult.risk?.riskLevel})</span>
          <strong>{walletResult.risk?.riskScore} / 100</strong>
        </div>
      </section>

      <section className="trace-layout">
        <div className="trace-canvas">
          <div className="canvas-label">
            <CircleDot size={15} /> CRYPTO MONEY FLOW{" "}
            <span>
              {walletResult.dataSource === "LIVE_BLOCKCHAIN_API"
                ? "LIVE BLOCKCHAIN"
                : "SIMULATED DEMO"}
            </span>
          </div>

          <div className="trace-canvas-legend" aria-hidden="true">
            <span><i className="dot danger" />Flagged</span>
            <span><i className="dot exchange" />Exchange</span>
            <span><i className="dot normal" />Wallet</span>
          </div>

          <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="trace-lines">
            {edges.map((edge, i) => {
              const fromNode = nodes.find((n) => n.id.toLowerCase() === edge.from.toLowerCase());
              const toNode = nodes.find((n) => n.id.toLowerCase() === edge.to.toLowerCase());
              if (!fromNode || !toNode) return null;
              return (
                <line
                  key={i}
                  x1={fromNode.x}
                  y1={fromNode.y}
                  x2={toNode.x}
                  y2={toNode.y}
                  className={edge.suspicious ? "trace-line highlighted" : "trace-line"}
                />
              );
            })}
          </svg>

          {nodes.map((n) => (
            <button
              key={n.id}
              type="button"
              className={`trace-node ${n.kind === "center" ? "danger" : n.kind} ${
                selectedNodeId === n.id ? "selected" : ""
              }`}
              style={{ left: `${n.x}%`, top: `${n.y}%` }}
              onClick={() => setSelectedNodeId(n.id)}
            >
              <span className="node-core" />
              <strong>{n.shortLabel}</strong>
              <small>
                {n.exchange || n.flaggedTag || "Unattributed"}
              </small>
            </button>
          ))}
        </div>

        <aside className="trace-detail">
          <span className="trace-kicker">INSPECTED NODE</span>
          <h2 style={{ fontSize: "15px", wordBreak: "break-all" }}>
            {activeNode?.id || walletResult.address}
          </h2>
          <p>
            {activeNode?.exchange
              ? `Known Exchange: ${activeNode.exchange}`
              : activeNode?.flaggedTag || "Unknown / Unattributed Wallet"}
          </p>

          <div className={`trace-risk ${activeNode?.kind === "exchange" ? "exchange" : "danger"}`}>
            {activeNode?.kind === "exchange"
              ? "Verified Exchange Attribution"
              : activeNode?.flaggedTag
              ? "Flagged Watchlist Match"
              : "Unattributed Address"}
          </div>

          <div className="trace-detail-row">
            <span>Network</span>
            <strong>{walletResult.network}</strong>
          </div>
          <div className="trace-detail-row">
            <span>Data Source</span>
            <strong>
              {walletResult.dataSource === "LIVE_BLOCKCHAIN_API" ? "Live API" : "Simulated Demo"}
            </strong>
          </div>
          <div className="trace-detail-row">
            <span>Connected Exchanges</span>
            <strong>
              {walletResult.connectedExchanges?.length
                ? walletResult.connectedExchanges.map((e) => e.exchange).join(", ")
                : "None"}
            </strong>
          </div>

          <div className="trace-detail-actions">
            <a href="#/risk-analysis" className="trace-action-primary">
              <Gauge size={14} /> Open Risk Breakdown <ArrowUpRight size={13} />
            </a>
            <a href="#/fraud-reporting" className="trace-action-secondary">
              <FileWarning size={14} /> Report This Wallet
            </a>
          </div>

          <p className="trace-note">{walletResult.provider}</p>
        </aside>
      </section>

      {/* Transparent Risk Reasons & Transactions Table */}
      <div className="ws-grid" style={{ marginTop: "14px" }}>
        <section className="ws-panel">
          <div className="ws-panel-head">
            <div>
              <h2>Transparent Risk Explanation</h2>
              <p>Auditable rules contributing to the {walletResult.risk?.riskScore}/100 score</p>
            </div>
            <span className="ws-badge">{walletResult.risk?.riskLevel}</span>
          </div>
          <div className="trace-reasons-list">
            {(walletResult.risk?.reasons || []).map((r, idx) => (
              <div key={idx} className="trace-reason-item">
                <div>
                  <strong>{r.rule}</strong>
                  <p>{r.detail}</p>
                </div>
                <span className={`ws-risk-tag ${r.severity}`}>+{r.points} pts</span>
              </div>
            ))}
          </div>
        </section>

        <section className="ws-panel">
          <div className="ws-panel-head">
            <div>
              <h2>Incoming &amp; Outgoing Transactions</h2>
              <p>Latest transfers for {walletResult.address.slice(0, 10)}...</p>
            </div>
          </div>
          <div className="ws-table-wrap">
            <table className="ws-table">
              <thead>
                <tr>
                  <th>Direction</th>
                  <th>Amount</th>
                  <th>Counterparty</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {(walletResult.transactions || []).map((tx, idx) => (
                  <tr key={idx}>
                    <td>
                      <span className={`ws-risk-tag ${tx.direction === "incoming" ? "low" : "medium"}`}>
                        {tx.direction}
                      </span>
                    </td>
                    <td>{tx.amount}</td>
                    <td className="ws-mono">
                      {(tx.direction === "incoming" ? tx.from : tx.to).slice(0, 14)}...
                    </td>
                    <td>{tx.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
