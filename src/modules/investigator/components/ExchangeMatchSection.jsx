import { useState } from "react";
import {
  Wallet,
  Building2,
  Copy,
  Check,
  Lock,
  ShieldAlert,
} from "lucide-react";

export default function ExchangeMatchSection({
  wallets = [],
  onFreezeRequest,
}) {
  const [copiedMap, setCopiedMap] = useState({});
  const [processingFreeze, setProcessingFreeze] = useState(null);

  function handleCopy(text) {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedMap((prev) => ({ ...prev, [text]: true }));
    setTimeout(() => {
      setCopiedMap((prev) => ({ ...prev, [text]: false }));
    }, 2000);
  }

  async function handleFreeze(walletAddress, exchangeName) {
    const key = `${walletAddress}-${exchangeName}`;
    setProcessingFreeze(key);
    try {
      await onFreezeRequest(walletAddress, exchangeName);
    } finally {
      setProcessingFreeze(null);
    }
  }

  function getRiskScoreClass(score) {
    if (score >= 90) return "badge-critical";
    if (score >= 70) return "badge-high";
    if (score >= 50) return "badge-medium";
    return "badge-low";
  }

  return (
    <div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          marginBottom: 16,
          fontSize: 12,
          color: "var(--inv-text-muted)",
        }}
      >
        <ShieldAlert size={14} style={{ color: "var(--inv-yellow)" }} />
        <span>
          Simulated On-Chain Intelligence: Flagged Suspect Wallets & Associated Centralized Exchange (CEX) Inflow Accounts
        </span>
      </div>

      {wallets.length === 0 ? (
        <div style={{ color: "var(--inv-text-muted)", fontSize: 13, textAlign: "center", padding: "20px 0" }}>
          No suspect wallets linked to this investigation.
        </div>
      ) : (
        wallets.map((wallet, idx) => (
          <div className="wallet-card" key={wallet.address || idx}>
            <div className="wallet-top">
              <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <Wallet size={16} style={{ color: "var(--inv-yellow)" }} />
                  <span style={{ fontWeight: 600, fontSize: 13 }}>{wallet.chain}</span>
                </div>

                <div className="wallet-address-chip">
                  <span>{wallet.address}</span>
                  <button
                    type="button"
                    className="copy-btn"
                    onClick={() => handleCopy(wallet.address)}
                    title="Copy address"
                  >
                    {copiedMap[wallet.address] ? <Check size={13} style={{ color: "var(--inv-green)" }} /> : <Copy size={13} />}
                  </button>
                </div>
              </div>

              <div className="risk-meter-wrapper">
                <span style={{ fontSize: 11, color: "var(--inv-text-muted)" }}>AML Risk Score:</span>
                <span className={`risk-score-badge badge ${getRiskScoreClass(wallet.riskScore)}`}>
                  {wallet.riskScore}/100 ({wallet.riskLevel})
                </span>
              </div>
            </div>

            {/* Wallet Details: Tags & Balance */}
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8 }}>
              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {wallet.tags.map((tag) => (
                  <span
                    key={tag}
                    style={{
                      fontSize: 11,
                      background: "rgba(255, 255, 255, 0.05)",
                      border: "1px solid var(--inv-border)",
                      padding: "2px 8px",
                      borderRadius: 4,
                      color: "var(--inv-text-main)",
                    }}
                  >
                    #{tag}
                  </span>
                ))}
              </div>

              <div style={{ fontSize: 12, color: "var(--inv-text-muted)" }}>
                Current On-Chain Balance: <strong style={{ color: "#ffffff" }}>{wallet.balance}</strong>
              </div>
            </div>

            {/* Exchange Match Cards */}
            <div style={{ marginTop: 8 }}>
              <div style={{ fontSize: 11, color: "var(--inv-text-muted)", textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 8, fontWeight: 700 }}>
                Matched CEX Hot/Deposit Wallets ({wallet.exchangeMatches.length} Found)
              </div>

              {wallet.exchangeMatches.map((match, mIdx) => {
                const freezeKey = `${wallet.address}-${match.exchange}`;
                const isFrozen = match.freezeStatus === "Freeze Requested" || match.freezeStatus === "Assets Frozen";

                return (
                  <div className="exchange-match-card" key={match.exchange || mIdx}>
                    <div>
                      <div className="exchange-brand-pill">
                        <Building2 size={16} style={{ color: "var(--inv-yellow)" }} />
                        <span>{match.exchange} Compliance Desk</span>
                        <span
                          style={{
                            fontSize: 11,
                            fontWeight: 500,
                            background: "rgba(59, 130, 246, 0.15)",
                            color: "#60a5fa",
                            padding: "2px 6px",
                            borderRadius: 4,
                          }}
                        >
                          {match.kycStatus}
                        </span>
                      </div>

                      <div style={{ fontSize: 12, color: "var(--inv-text-muted)", marginTop: 4 }}>
                        Matched Deposit Entity: <strong style={{ color: "var(--inv-text-main)" }}>{match.matchType}</strong>
                      </div>

                      <div style={{ fontSize: 11, color: "var(--inv-text-subtle)", marginTop: 2 }}>
                        Jurisdiction: {match.jurisdiction} • Matched At: {match.matchedAt}
                      </div>

                      {match.freezeRef && (
                        <div style={{ fontSize: 11, color: "var(--inv-yellow)", marginTop: 4, fontFamily: "ui-monospace, monospace" }}>
                          Legal Freeze Docket Ref: {match.freezeRef}
                        </div>
                      )}
                    </div>

                    <div>
                      <button
                        type="button"
                        className="freeze-trigger-btn"
                        disabled={isFrozen || processingFreeze === freezeKey}
                        onClick={() => handleFreeze(wallet.address, match.exchange)}
                        title={isFrozen ? "Freeze request already in effect" : "Issue immediate legal freeze order"}
                      >
                        <Lock size={13} />
                        <span>
                          {processingFreeze === freezeKey
                            ? "Transmitting Notice..."
                            : isFrozen
                            ? `Status: ${match.freezeStatus}`
                            : `Request ${match.exchange} Asset Freeze`}
                        </span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
