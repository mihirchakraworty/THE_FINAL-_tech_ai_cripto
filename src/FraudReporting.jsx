import { useState } from "react";
import { AlertCircle, ArrowUpRight, CheckCircle2, Loader2, ShieldAlert } from "lucide-react";
import "./FraudReporting.css";
import { forensicsService } from "./services/forensicsService";

export default function FraudReporting() {
  const [form, setForm] = useState({
    victimName: "",
    victimEmail: "",
    walletAddress: "",
    network: "ethereum",
    cryptocurrency: "ETH",
    transactionHash: "",
    fraudAmountCrypto: "",
    fraudAmountUsd: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => {
      const next = { ...prev, [name]: value };
      if (name === "network") {
        const symbolMap = {
          bitcoin: "BTC",
          ethereum: "ETH",
          bnb: "BNB",
          polygon: "MATIC",
        };
        next.cryptocurrency = symbolMap[value] || prev.cryptocurrency;
      }
      return next;
    });
  }

  function fillSampleReport() {
    setError("");
    setSubmitted(null);
    setForm({
      victimName: "Aarav Sharma",
      victimEmail: "aarav.sharma@example.com",
      walletAddress: "0x742d35Cc6634C0532925a3b844Bc454e4438f44e",
      network: "ethereum",
      cryptocurrency: "ETH",
      transactionHash:
        "0x9f2a1c4b7e8d0123456789abcdef0123456789abcdef0123456789abcdef1101",
      fraudAmountCrypto: "4.25",
      fraudAmountUsd: "$10,640.00",
      description:
        "Unauthorized token approval drained 4.25 ETH via phishing liquidity contract.",
    });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitted(null);
    setLoading(true);

    try {
      const res = await forensicsService.submitFraudReport({
        victimName: form.victimName.trim() || "Anonymous Victim",
        victimEmail: form.victimEmail.trim() || "victim@example.com",
        walletAddress: form.walletAddress.trim(),
        network: form.network,
        cryptocurrency: form.cryptocurrency,
        transactionHash: form.transactionHash.trim(),
        fraudAmountCrypto: form.fraudAmountCrypto.trim(),
        fraudAmountUsd: form.fraudAmountUsd.trim() || "$0.00",
        description: form.description.trim(),
      });
      setSubmitted(res);
    } catch (err) {
      setError(err.message || "Failed to submit fraud report.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="page">
      <section className="report-container">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", flexWrap: "wrap", marginBottom: "8px" }}>
          <div>
            <h1>
              <ShieldAlert size={20} style={{ verticalAlign: "middle", marginRight: "8px" }} />
              Crypto Fraud Reporting Center
            </h1>
            <p className="subtitle">
              Submit victim-reported cryptocurrency fraud to generate an investigation case in SQLite.
            </p>
          </div>
          <button
            type="button"
            className="ws-secondary"
            onClick={fillSampleReport}
          >
            Fill ETH Sample
          </button>
        </div>

        <form onSubmit={handleSubmit} className="report-form">
          <div className="form-field">
            <label htmlFor="victimName">Victim / Reporter Name</label>
            <input
              id="victimName"
              name="victimName"
              type="text"
              placeholder="Aarav Sharma"
              value={form.victimName}
              onChange={handleChange}
            />
          </div>

          <div className="form-field">
            <label htmlFor="victimEmail">Contact Email</label>
            <input
              id="victimEmail"
              name="victimEmail"
              type="email"
              placeholder="reporter@example.com"
              value={form.victimEmail}
              onChange={handleChange}
            />
          </div>

          <div className="form-field">
            <label htmlFor="network">Blockchain Network *</label>
            <select
              id="network"
              name="network"
              value={form.network}
              onChange={handleChange}
            >
              <option value="ethereum">Ethereum</option>
              <option value="bitcoin">Bitcoin</option>
              <option value="bnb">BNB Chain</option>
              <option value="polygon">Polygon</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="cryptocurrency">Cryptocurrency *</label>
            <select
              id="cryptocurrency"
              name="cryptocurrency"
              value={form.cryptocurrency}
              onChange={handleChange}
            >
              <option value="ETH">ETH (Ethereum)</option>
              <option value="BTC">BTC (Bitcoin)</option>
              <option value="BNB">BNB (BNB Chain)</option>
              <option value="MATIC">MATIC (Polygon)</option>
              <option value="USDT">USDT (Tether)</option>
              <option value="USDC">USDC (USD Coin)</option>
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="walletAddress">Suspicious Wallet Address *</label>
            <input
              id="walletAddress"
              name="walletAddress"
              type="text"
              placeholder="0x... or bc1..."
              value={form.walletAddress}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="transactionHash">Transaction Hash (Optional)</label>
            <input
              id="transactionHash"
              name="transactionHash"
              type="text"
              placeholder="0x... (64 hex chars)"
              value={form.transactionHash}
              onChange={handleChange}
            />
          </div>

          <div className="form-field">
            <label htmlFor="fraudAmountCrypto">Fraud Amount (Crypto) *</label>
            <input
              id="fraudAmountCrypto"
              name="fraudAmountCrypto"
              type="text"
              placeholder="e.g. 4.25"
              value={form.fraudAmountCrypto}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="fraudAmountUsd">Estimated Loss (USD)</label>
            <input
              id="fraudAmountUsd"
              name="fraudAmountUsd"
              type="text"
              placeholder="e.g. $10,640.00"
              value={form.fraudAmountUsd}
              onChange={handleChange}
            />
          </div>

          <div className="form-field description-field">
            <label htmlFor="description">Incident Description *</label>
            <textarea
              id="description"
              name="description"
              placeholder="Describe how the cryptocurrency fraud occurred..."
              value={form.description}
              onChange={handleChange}
              required
              rows="4"
            />
          </div>

          <button type="submit" disabled={loading}>
            {loading ? (
              <>
                <Loader2 size={14} className="ct-spin" /> Submitting Case...
              </>
            ) : (
              "Submit Fraud Report"
            )}
          </button>

          {error && (
            <p
              className="success-message"
              role="alert"
              style={{ color: "var(--ct-danger)", display: "flex", alignItems: "center", gap: "6px" }}
            >
              <AlertCircle size={15} /> {error}
            </p>
          )}

          {submitted && (
            <div
              className="success-message"
              role="status"
              style={{
                gridColumn: "1 / -1",
                padding: "10px 12px",
                borderRadius: "8px",
                border: "1px solid rgba(52, 211, 153, 0.35)",
                background: "rgba(52, 211, 153, 0.1)",
                color: "var(--ct-success)",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: "10px",
                flexWrap: "wrap",
              }}
            >
              <span style={{ display: "inline-flex", alignItems: "center", gap: "6px" }}>
                <CheckCircle2 size={15} />
                {submitted.message} (Risk: {submitted.risk?.riskScore}/100 · {submitted.risk?.riskLevel})
              </span>
              <a
                href="#/admin"
                style={{
                  color: "var(--ct-primary-bright)",
                  fontWeight: 700,
                  textDecoration: "none",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "4px",
                }}
              >
                Open in Cases &amp; Evidence <ArrowUpRight size={14} />
              </a>
            </div>
          )}
        </form>

        <footer>CryptoTrace AI · Persists directly to SQLite Investigation Database</footer>
      </section>
    </main>
  );
}
