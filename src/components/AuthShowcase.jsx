import { useState } from "react";
import { Activity, Network, PlayCircle, ShieldAlert, ShieldCheck, Wallet } from "lucide-react";
import { THEMES } from "../utils/theme";
import WorkflowDemoPlayer from "./WorkflowDemoPlayer";

const miniBars = [38, 54, 44, 72, 61, 86, 68, 92, 76, 84];

export default function AuthShowcase({ theme, onThemeChange }) {
  const [previewMode, setPreviewMode] = useState("video");
  return (
    <section className="ct-showcase" aria-label="CryptoTrace AI Platform Overview">
      <div className="ct-showcase-top">
        <a href="#/" className="ct-brand" aria-label="CryptoTrace AI Home">
          <span className="ct-brand-badge">
            <ShieldCheck size={20} />
          </span>
          <span className="ct-brand-text">
            CryptoTrace <b>AI</b>
          </span>
        </a>

        <div className="ct-showcase-controls">
          <div className="ct-theme-switcher" role="group" aria-label="Theme selector">
            {THEMES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`ct-theme-btn ${theme === item.id ? "active" : ""}`}
                onClick={() => onThemeChange(item.id)}
                title={item.label}
              >
                <span
                  className="ct-theme-swatch"
                  style={{ background: item.swatch }}
                />
                <span>{item.label.split(" ")[0]}</span>
              </button>
            ))}
          </div>

          <span className="ct-env-pill">
            <span className="ct-env-dot" />
            FORENSIC SUITE
          </span>
        </div>
      </div>

      <div className="ct-showcase-copy">
        <h1>
          Investigate Smarter.
          <br />
          <span className="ct-heading-gradient">Detect Faster.</span>
        </h1>
        <p>
          Trace illicit cryptocurrency flows across chains, uncover mixer and
          exchange endpoints, and generate audit-ready forensic evidence in
          minutes.
        </p>
      </div>

      {/* Framed Regulatory & Enforcement Visual Banner */}
      <div className="ct-compliance-banner">
        <img
          src="./login-hero.jpg"
          alt="Cryptocurrency regulation and blockchain enforcement intelligence"
        />
        <div className="ct-compliance-overlay">
          <span className="ct-compliance-kicker">REGULATORY &amp; AML COMPLIANCE</span>
          <strong>Audit-Ready Blockchain Enforcement Intelligence</strong>
        </div>
      </div>

      {/* Miniature Dashboard Preview + Animated Network / Working Demo Video */}
      <div className="ct-mini-dash">
        <div className="ct-mini-dash-bar">
          <div className="ct-window-dots" aria-hidden="true">
            <span />
            <span />
            <span />
          </div>

          <div className="ct-dash-tabs" role="tablist" aria-label="Preview mode">
            <button
              type="button"
              role="tab"
              aria-selected={previewMode === "video"}
              className={previewMode === "video" ? "active" : ""}
              onClick={() => setPreviewMode("video")}
            >
              <PlayCircle size={13} />
              <span>How It Works</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={previewMode === "network"}
              className={previewMode === "network" ? "active" : ""}
              onClick={() => setPreviewMode("network")}
            >
              <Network size={13} />
              <span>Live Cluster</span>
            </button>
          </div>

          <span className="ct-mini-dash-status">OPERATIONAL</span>
        </div>

        <div className="ct-mini-dash-body">
          {previewMode === "video" ? (
            <WorkflowDemoPlayer />
          ) : (
            <>
              {/* Animated Blockchain Network SVG */}
              <div className="ct-network-stage">
                <svg
                  viewBox="0 0 520 210"
                  className="ct-network-svg"
                  role="img"
                  aria-label="Animated blockchain transaction cluster graph"
                >
                  <g className="ct-net-edges">
                    <path d="M260 105 L125 52" />
                    <path d="M260 105 L395 48" />
                    <path d="M260 105 L118 162" />
                    <path d="M260 105 L398 158" />
                    <path d="M125 52 L55 108" />
                    <path d="M395 48 L465 106" />
                    <path d="M118 162 L55 108" />
                    <path d="M398 158 L465 106" />
                  </g>

                  <g className="ct-net-nodes">
                    <circle cx="55" cy="108" r="10" className="node-muted" />
                    <circle cx="125" cy="52" r="13" className="node-violet" />
                    <circle cx="395" cy="48" r="13" className="node-violet" />
                    <circle cx="118" cy="162" r="12" className="node-maroon" />
                    <circle cx="398" cy="158" r="14" className="node-danger" />
                    <circle cx="465" cy="106" r="11" className="node-success" />
                    <circle cx="260" cy="105" r="22" className="node-core" />
                  </g>

                  <g className="ct-net-labels">
                    <text x="260" y="109" textAnchor="middle">
                      0x71C
                    </text>
                    <text x="125" y="31" textAnchor="middle">
                      Bridge
                    </text>
                    <text x="395" y="27" textAnchor="middle">
                      Mixer Hop
                    </text>
                    <text x="118" y="189" textAnchor="middle">
                      Wallet B
                    </text>
                    <text x="398" y="186" textAnchor="middle">
                      Flagged CEX
                    </text>
                  </g>
                </svg>

                {/* Floating Transaction Indicators */}
                <div className="ct-float-tx ct-float-1">
                  <span className="ct-float-dot high" />
                  <span>0x71C...92A1 · 2.45 ETH</span>
                  <b>HIGH</b>
                </div>
                <div className="ct-float-tx ct-float-2">
                  <span className="ct-float-dot ok" />
                  <span>CEX KYC Match · Verified</span>
                </div>
              </div>

              {/* Mini Volume Bars */}
              <div className="ct-mini-chart-row">
                <div className="ct-mini-chart-meta">
                  <span>24h Cluster Velocity</span>
                  <strong>+18.4% flagged hops</strong>
                </div>
                <div className="ct-mini-bars" aria-hidden="true">
                  {miniBars.map((h, idx) => (
                    <span
                      key={idx}
                      style={{ height: `${h}%`, animationDelay: `${idx * 45}ms` }}
                    />
                  ))}
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Small Risk Analytics Cards */}
      <div className="ct-risk-cards">
        <article className="ct-risk-mini-card">
          <div className="ct-risk-mini-icon">
            <ShieldAlert size={16} />
          </div>
          <div>
            <span>Cluster Risk Score</span>
            <strong>84 / 100</strong>
          </div>
        </article>

        <article className="ct-risk-mini-card">
          <div className="ct-risk-mini-icon">
            <Wallet size={16} />
          </div>
          <div>
            <span>Wallets Screened</span>
            <strong>1,284</strong>
          </div>
        </article>

        <article className="ct-risk-mini-card">
          <div className="ct-risk-mini-icon">
            <Activity size={16} />
          </div>
          <div>
            <span>Active Cases</span>
            <strong>24 Open</strong>
          </div>
        </article>
      </div>
    </section>
  );
}
