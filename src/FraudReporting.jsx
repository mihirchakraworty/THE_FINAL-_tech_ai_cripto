import { useState } from "react";
import "./FraudReporting.css";

function App() {
  const [form, setForm] = useState({
    walletAddress: "",
    network: "Ethereum",
    transactionHash: "",
    description: "",
  });

  const [message, setMessage] = useState("");

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit(e) {
    e.preventDefault();

    setMessage(
      "Fraud report submitted successfully! (Demo mode)"
    );

    console.log("Fraud Report:", form);
  }

  return (
    <main className="page">
      <section className="report-container">
        <h1>♙ Fraud Reporting Center</h1>

        <p className="subtitle">
          Report suspicious blockchain transactions
        </p>

        <form onSubmit={handleSubmit} className="report-form">
          <div className="form-field">
          <label htmlFor="walletAddress">
            Suspicious Wallet Address *
          </label>

          <input
            id="walletAddress"
            name="walletAddress"
            type="text"
            placeholder="Enter wallet address"
            value={form.walletAddress}
            onChange={handleChange}
            required
          />
          </div>

          <div className="form-field">
          <label htmlFor="network">Blockchain Network</label>

          <select
            id="network"
            name="network"
            value={form.network}
            onChange={handleChange}
          >
            <option>Ethereum</option>
            <option>Bitcoin</option>
            <option>Polygon</option>
            <option>BNB Smart Chain</option>
            <option>Solana</option>
          </select>
          </div>

          <div className="form-field">
          <label htmlFor="transactionHash">
            Transaction Hash
          </label>

          <input
            id="transactionHash"
            name="transactionHash"
            type="text"
            placeholder="Enter transaction hash"
            value={form.transactionHash}
            onChange={handleChange}
          />
          </div>

          <div className="form-field description-field">
          <label htmlFor="description">
            Incident Description *
          </label>

          <textarea
            id="description"
            name="description"
            placeholder="Describe the suspicious activity"
            value={form.description}
            onChange={handleChange}
            required
            rows="4"
          />
          </div>

          <button type="submit">
            ➤ Submit Fraud Report
          </button>

          {message && (
            <p className="success-message" role="status">
              {message}
            </p>
          )}
        </form>

        <footer>TechX | SIH 2026 • PS 183</footer>
      </section>
    </main>
  );
}

export default App;