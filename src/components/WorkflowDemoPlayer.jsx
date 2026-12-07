import { useEffect, useState } from "react";
import {
  FileCheck2,
  Gauge,
  Network,
  Pause,
  Play,
  RotateCcw,
  Search,
  ShieldAlert,
} from "lucide-react";

const SCENES = [
  {
    id: "ingest",
    step: "01",
    title: "Ingest Suspicious Wallet",
    subtitle: "Enter any BTC, ETH, or USDT address to initiate multi-chain scan.",
    duration: "0:00 – 0:06",
    icon: Search,
    metricLabel: "Target Address",
    metricValue: "0x71C9...92A1",
    badge: "SCANNING ETHEREUM",
    highlights: [
      "Validates address checksum & chain",
      "Pulls 24h counterparty transfers",
      "Screens against OFAC & sanctions lists",
    ],
  },
  {
    id: "trace",
    step: "02",
    title: "Trace Mixer & Bridge Hops",
    subtitle: "Map obfuscated fund flows across bridges, peel chains, and DEXs.",
    duration: "0:06 – 0:12",
    icon: Network,
    metricLabel: "Cluster Depth",
    metricValue: "4 Hops · 14 Wallets",
    badge: "BRIDGE DETECTED",
    highlights: [
      "Detects equal-output mixer splitting",
      "Links cross-chain bridge deposits",
      "Identifies centralized exchange exit",
    ],
  },
  {
    id: "score",
    step: "03",
    title: "AI Risk & AML Scoring",
    subtitle: "Compute explainable risk factors and behavioral anomaly scores.",
    duration: "0:12 – 0:18",
    icon: Gauge,
    metricLabel: "AI Risk Score",
    metricValue: "84 / 100 · HIGH",
    badge: "HIGH RISK FLAGGED",
    highlights: [
      "Darknet & mixer proximity: 92%",
      "Rapid peel-chain velocity: 78%",
      "Direct CEX KYC match: Binance",
    ],
  },
  {
    id: "evidence",
    step: "04",
    title: "Seal Evidence & Freeze",
    subtitle: "Generate SHA-256 verified reports and dispatch CEX freeze requests.",
    duration: "0:18 – 0:24",
    icon: FileCheck2,
    metricLabel: "Evidence Hash",
    metricValue: "SHA-256 Verified",
    badge: "CASE READY",
    highlights: [
      "Locks immutable audit trail log",
      "Exports court-ready forensic PDF",
      "Notifies exchange compliance desk",
    ],
  },
];

const SCENE_MS = 4500;

export default function WorkflowDemoPlayer() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (!playing) return undefined;

    const tickMs = 50;
    const stepPct = (tickMs / SCENE_MS) * 100;

    const timer = window.setInterval(() => {
      setProgress((prev) => {
        if (prev + stepPct >= 100) {
          setActiveIndex((idx) => (idx + 1) % SCENES.length);
          return 0;
        }
        return prev + stepPct;
      });
    }, tickMs);

    return () => window.clearInterval(timer);
  }, [playing]);

  function selectScene(index) {
    setActiveIndex(index);
    setProgress(0);
  }

  function handleReplay() {
    setActiveIndex(0);
    setProgress(0);
    setPlaying(true);
  }

  const scene = SCENES[activeIndex];
  const SceneIcon = scene.icon;
  const totalPct = ((activeIndex + progress / 100) / SCENES.length) * 100;

  return (
    <div className="ct-video-player" aria-label="How CryptoTrace AI Works">
      {/* Animated Scene Viewport */}
      <div key={scene.id} className="ct-video-stage">
        <div className="ct-video-stage-top">
          <span className="ct-video-step">
            STEP {scene.step} / 04 · {scene.duration}
          </span>
          <span className="ct-video-badge">
            <ShieldAlert size={12} />
            {scene.badge}
          </span>
        </div>

        <div className="ct-video-main">
          <div className="ct-video-icon-box">
            <SceneIcon size={24} />
          </div>
          <div className="ct-video-copy">
            <h3>{scene.title}</h3>
            <p>{scene.subtitle}</p>
          </div>
          <div className="ct-video-metric">
            <span>{scene.metricLabel}</span>
            <strong>{scene.metricValue}</strong>
          </div>
        </div>

        <ul className="ct-video-points">
          {scene.highlights.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      {/* Player Controls & Timeline */}
      <div className="ct-video-controls">
        <button
          type="button"
          className="ct-video-play-btn"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? "Pause walkthrough" : "Play walkthrough"}
        >
          {playing ? <Pause size={14} /> : <Play size={14} />}
          <span>{playing ? "Pause" : "Play"}</span>
        </button>

        <div className="ct-video-timeline" aria-label="Walkthrough progress">
          <div
            className="ct-video-timeline-fill"
            style={{ width: `${totalPct}%` }}
          />
        </div>

        <button
          type="button"
          className="ct-video-replay-btn"
          onClick={handleReplay}
          aria-label="Restart walkthrough"
          title="Restart walkthrough"
        >
          <RotateCcw size={13} />
        </button>
      </div>

      {/* Chapter Selector */}
      <div className="ct-video-chapters">
        {SCENES.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            className={`ct-chapter-btn ${idx === activeIndex ? "active" : ""}`}
            onClick={() => selectScene(idx)}
          >
            <b>{item.step}</b>
            <span>{item.title.split(" ")[0]}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
