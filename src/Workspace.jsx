import { useMemo, useState } from 'react';
import {
  Activity,
  ArrowUpRight,
  Bell,
  Bot,
  ChevronRight,
  CircleHelp,
  Clock3,
  FileCheck2,
  FileWarning,
  Fingerprint,
  Gauge,
  LayoutDashboard,
  Menu,
  Network,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Wallet,
  X,
} from 'lucide-react';
import './Workspace.css';
import FraudReporting from './FraudReporting';
import WalletTracing from './WalletTracing';
import RiskAnalysisModule from './RiskAnalysisModule';
import { InvestigatorDashboard } from './modules/investigator';
import { THEMES, applyTheme, getStoredTheme } from './utils/theme';

const navGroups = [
  {
    label: 'INVESTIGATIONS',
    items: [
      ['#/investigator', 'Overview dashboard', LayoutDashboard],
      ['#/wallet-tracing', 'Wallet investigation', Wallet],
      ['#/transactions', 'Transaction explorer', Activity],
      ['#/network', 'Network visualization', Network],
    ],
  },
  {
    label: 'INTELLIGENCE & CASES',
    items: [
      ['#/risk-analysis', 'AI risk analysis', Gauge],
      ['#/fraud-reporting', 'Fraud reports', FileWarning],
      ['#/admin', 'Case management', ShieldCheck],
      ['#/evidence', 'Evidence vault', FileCheck2],
    ],
  },
  {
    label: 'SYSTEM',
    items: [
      ['#/assistant', 'AI assistant', Bot],
      ['#/settings', 'Profile & settings', Settings],
    ],
  },
];

const allNavItems = navGroups.flatMap((g) => g.items);

const samples = [
  { id: 'TX-90821', from: '0x71C...92A1', to: '0xA91...3F20', amount: '2.45 ETH', risk: 'High', time: '2 min ago' },
  { id: 'TX-90820', from: '0xE42...1B88', to: '0x71C...92A1', amount: '0.82 BTC', risk: 'Medium', time: '18 min ago' },
  { id: 'TX-90819', from: '0xB11...A8D2', to: '0xC22...90F1', amount: '14.20 ETH', risk: 'Low', time: '41 min ago' },
  { id: 'TX-90818', from: '0xA91...3F20', to: '0xE42...1B88', amount: '5,200 USDT', risk: 'Critical', time: '1 hr ago' },
];

const series7d = [34, 48, 40, 67, 54, 78, 61, 88, 70, 58, 82, 94, 73, 62, 86, 69, 100, 78, 90, 65, 83, 58, 74, 92, 68, 80, 55, 72];
const series30d = [52, 64, 58, 74, 82, 69, 77, 91, 84, 73, 66, 88, 95, 79, 83, 92, 71, 64, 89, 96, 82, 76, 88, 94, 79, 85, 91, 87];

function getSessionUser() {
  try {
    const raw = localStorage.getItem('ct-session');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.name) {
        const initials = parsed.name
          .split(/\s+/)
          .filter(Boolean)
          .slice(0, 2)
          .map((w) => w[0].toUpperCase())
          .join('');
        return { ...parsed, initials: initials || 'MI' };
      }
    }
  } catch {
    // Ignore storage errors
  }
  return { name: 'Maya Lin', role: 'Lead Investigator', email: 'investigator@cryptotrace.ai', initials: 'MI' };
}

function Stat({ label, value, detail, icon: Icon }) {
  return (
    <article className="ws-stat">
      <div className="ws-stat-top">
        <span>{label}</span>
        <i><Icon size={17} /></i>
      </div>
      <strong>{value}</strong>
      <small>{detail}</small>
    </article>
  );
}

function PageTitle({ eyebrow, title, desc, action }) {
  return (
    <div className="ws-heading">
      <div>
        <span className="ws-eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{desc}</p>
      </div>
      {action}
    </div>
  );
}

function Dashboard() {
  const [quickAddress, setQuickAddress] = useState('');
  const [timeframe, setTimeframe] = useState('7d');
  const bars = timeframe === '7d' ? series7d : series30d;

  function handleQuickTrace(e) {
    e.preventDefault();
    window.location.hash = '#/wallet-tracing';
  }

  return (
    <>
      <PageTitle
        eyebrow="INVESTIGATION OVERVIEW"
        title="Command center"
        desc="Monitor wallet clusters, AML risk signals, and active forensic cases."
        action={
          <div className="ws-heading-actions">
            <a className="ws-secondary" href="#/fraud-reporting">
              <FileWarning size={15} /> Report fraud
            </a>
            <a className="ws-primary" href="#/wallet-tracing">
              <Search size={15} /> Investigate wallet
            </a>
          </div>
        }
      />

      <form className="ws-quick-bar" onSubmit={handleQuickTrace}>
        <Search size={16} className="ws-quick-icon" />
        <input
          type="text"
          value={quickAddress}
          onChange={(e) => setQuickAddress(e.target.value)}
          placeholder="Quick trace: paste a wallet address (0x...), TX hash, or case ID..."
          aria-label="Quick wallet trace"
        />
        <button type="submit" className="ws-primary">
          Launch trace <ArrowUpRight size={14} />
        </button>
      </form>

      <div className="ws-stats">
        <Stat label="Active investigations" value="24" detail="+3 opened this week" icon={Fingerprint} />
        <Stat label="Wallets analyzed" value="1,284" detail="94.2% scoring precision" icon={Wallet} />
        <Stat label="High-risk alerts" value="18" detail="5 require urgent review" icon={ShieldAlert} />
        <Stat label="Evidence records" value="96" detail="SHA-256 integrity verified" icon={FileCheck2} />
      </div>

      <div className="ws-grid">
        <section className="ws-panel ws-wide">
          <div className="ws-panel-head">
            <div>
              <h2>Transaction activity</h2>
              <p>Flagged transfer volume across monitored chains</p>
            </div>
            <div className="ws-pill-tabs" role="tablist" aria-label="Timeframe">
              <button
                type="button"
                className={timeframe === '7d' ? 'active' : ''}
                onClick={() => setTimeframe('7d')}
              >
                7D
              </button>
              <button
                type="button"
                className={timeframe === '30d' ? 'active' : ''}
                onClick={() => setTimeframe('30d')}
              >
                30D
              </button>
            </div>
          </div>
          <div className="ws-chart">
            {bars.map((h, i) => (
              <span key={`${timeframe}-${i}`} style={{ height: `${h}%`, animationDelay: `${i * 18}ms` }} />
            ))}
          </div>
          <div className="ws-chart-labels">
            <span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span>
          </div>
        </section>

        <section className="ws-panel">
          <div className="ws-panel-head">
            <div>
              <h2>Risk distribution</h2>
              <p>Active cluster breakdown</p>
            </div>
            <span className="ws-badge">LIVE SAMPLE</span>
          </div>
          <div className="ws-risk-ring">
            <div>
              <strong>68%</strong>
              <small>Elevated risk</small>
            </div>
          </div>
          <div className="ws-legend">
            <span><i className="risk-dot critical" />Critical <b>12</b></span>
            <span><i className="risk-dot high" />High <b>18</b></span>
            <span><i className="risk-dot medium" />Medium <b>26</b></span>
            <span><i className="risk-dot low" />Low <b>44</b></span>
          </div>
        </section>
      </div>

      <section className="ws-panel ws-table-panel">
        <div className="ws-panel-head">
          <div>
            <h2>Recent flagged transactions</h2>
            <p>Latest high-priority records requiring investigator triage</p>
          </div>
          <a href="#/transactions" className="ws-text-link">
            View explorer <ChevronRight size={15} />
          </a>
        </div>
        <Transactions rows={samples} showAction />
      </section>
    </>
  );
}

function Transactions({ rows = samples, showAction = false }) {
  return (
    <div className="ws-table-wrap">
      <table className="ws-table">
        <thead>
          <tr>
            <th>Transaction ID</th>
            <th>From</th>
            <th>To</th>
            <th>Amount</th>
            <th>Risk</th>
            <th>Time</th>
            {showAction && <th aria-label="Action" />}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td className="ws-mono">{r.id}</td>
              <td className="ws-mono">{r.from}</td>
              <td className="ws-mono">{r.to}</td>
              <td>{r.amount}</td>
              <td>
                <span className={`ws-risk-tag ${r.risk.toLowerCase()}`}>{r.risk}</span>
              </td>
              <td>{r.time}</td>
              {showAction && (
                <td className="ws-table-action-cell">
                  <a href="#/wallet-tracing" className="ws-row-action">
                    Trace <ArrowUpRight size={13} />
                  </a>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Explorer() {
  const [q, setQ] = useState('');
  const rows = useMemo(
    () => samples.filter((x) => (x.id + x.from + x.to + x.risk).toLowerCase().includes(q.toLowerCase())),
    [q]
  );
  return (
    <>
      <PageTitle
        eyebrow="BLOCKCHAIN ACTIVITY"
        title="Transaction explorer"
        desc="Search and review transaction records in the investigation dataset."
      />
      <div className="ws-panel">
        <label className="ws-search">
          <Search size={17} />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search transaction ID, wallet or risk level..."
          />
        </label>
        <Transactions rows={rows} showAction />
      </div>
    </>
  );
}

function NetworkPage() {
  return (
    <>
      <PageTitle
        eyebrow="RELATIONSHIP INTELLIGENCE"
        title="Wallet network"
        desc="Explore links between wallets, mixers, and potential exchange endpoints."
      />
      <section className="ws-panel">
        <div className="ws-panel-head">
          <div>
            <h2>Connected wallet map</h2>
            <p>Relationship graph · edges represent traced transfers</p>
          </div>
          <span className="ws-badge">SIMULATED</span>
        </div>
        <div className="ws-network">
          <svg viewBox="0 0 760 360" role="img" aria-label="Illustrative wallet relationship graph">
            <g className="ws-edges">
              <path d="M380 165 L180 80 M380 165 L570 75 M380 165 L180 270 M380 165 L570 270 M180 80 L90 180 M570 75 L670 180 M180 270 L90 180 M570 270 L670 180" />
            </g>
            {[
              [380, 165, 'Primary wallet', 'core'],
              [180, 80, 'Wallet B', 'node'],
              [570, 75, 'Wallet C', 'node'],
              [180, 270, 'Wallet D', 'node'],
              [570, 270, 'Exchange X', 'exchange'],
              [90, 180, 'Wallet E', 'node'],
              [670, 180, 'Wallet F', 'node'],
            ].map(([x, y, t, c]) => (
              <g key={t} className={`ws-node ${c}`}>
                <circle cx={x} cy={y} r={c === 'core' ? 39 : 29} />
                <text x={x} y={y + 53} textAnchor="middle">{t}</text>
              </g>
            ))}
          </svg>
        </div>
        <div className="ws-note">
          <ShieldCheck size={17} /> Graph relationships are illustrative and require verification against authoritative chain records.
        </div>
      </section>
    </>
  );
}

function Assistant() {
  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');

  function ask(e) {
    e.preventDefault();
    if (!question.trim()) return;
    setAnswer(
      `For the question "${question}": start by validating the wallet address and reviewing its transaction history. Compare transfer frequency, counterparties and timing against your case context. This demo assistant uses guidance text only; it does not query a live AI model or blockchain.`
    );
    setQuestion('');
  }

  return (
    <>
      <PageTitle
        eyebrow="INVESTIGATION COPILOT"
        title="AI assistant"
        desc="A guided helper for structuring wallet and transaction investigations."
      />
      <section className="ws-panel ws-chat">
        <div className="ws-chat-welcome">
          <div className="ws-bot-icon"><Bot size={25} /></div>
          <h2>How can I help with this investigation?</h2>
          <p>Ask about wallet review steps, risk indicators or evidence handling.</p>
        </div>
        <div className="ws-suggestions">
          {[
            'How should I review a suspicious wallet?',
            'Explain common transaction risk indicators',
            'What should an investigation report include?',
          ].map((s) => (
            <button key={s} type="button" onClick={() => setQuestion(s)}>
              {s}
              <ArrowUpRight size={14} />
            </button>
          ))}
        </div>
        {answer && (
          <div className="ws-answer">
            <b>CryptoTrace Assistant</b>
            <p>{answer}</p>
          </div>
        )}
        <form className="ws-chat-form" onSubmit={ask}>
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            placeholder="Ask an investigation question..."
          />
          <button type="submit" className="ws-primary">
            Send <ArrowUpRight size={15} />
          </button>
        </form>
        <div className="ws-note">
          <CircleHelp size={15} /> Demo assistant. Outputs are educational and require investigator verification.
        </div>
      </section>
    </>
  );
}

function Evidence() {
  return (
    <>
      <PageTitle
        eyebrow="CASE DOCUMENTATION"
        title="Evidence vault"
        desc="Review evidence records and their integrity-verification status."
      />
      <div className="ws-stats">
        <Stat label="Evidence records" value="96" detail="Across active cases" icon={FileCheck2} />
        <Stat label="Verified hashes" value="91" detail="SHA-256 recorded" icon={ShieldCheck} />
        <Stat label="Awaiting review" value="5" detail="Investigator action needed" icon={Clock3} />
        <Stat label="Audit entries" value="312" detail="Immutable log" icon={Fingerprint} />
      </div>
      <section className="ws-panel">
        <div className="ws-panel-head">
          <div>
            <h2>Evidence handling</h2>
            <p>Use the case management module to add, verify, and review case evidence.</p>
          </div>
          <a className="ws-primary" href="#/admin">
            Open case manager <ArrowUpRight size={15} />
          </a>
        </div>
        <div className="ws-note">
          <Fingerprint size={17} /> SHA-256 can help detect file changes after hashing; it does not independently prove authenticity or chain of custody.
        </div>
      </section>
    </>
  );
}

function SettingsPage({ user, theme, onThemeChange }) {
  return (
    <>
      <PageTitle
        eyebrow="WORKSPACE PREFERENCES"
        title="Profile & settings"
        desc="Manage your workspace profile and theme preferences."
      />
      <section className="ws-panel ws-settings">
        <div className="ws-profile">
          <div className="ws-avatar">{user.initials}</div>
          <div>
            <h2>{user.name}</h2>
            <p>{user.role} · {user.email}</p>
          </div>
        </div>
        <div className="ws-setting-row">
          <div>
            <b>Theme preset</b>
            <small>Switch between Obsidian Violet, Cyber Cyan, and Daylight Slate</small>
          </div>
          <div className="ct-theme-switcher" role="group" aria-label="Theme selector">
            {THEMES.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`ct-theme-btn ${theme === item.id ? 'active' : ''}`}
                onClick={() => onThemeChange(item.id)}
              >
                <span className="ct-theme-swatch" style={{ background: item.swatch }} />
                <span>{item.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="ws-setting-row">
          <div>
            <b>Motion effects</b>
            <small>Subtle transitions and animated components</small>
          </div>
          <span className="ws-badge">ENABLED</span>
        </div>
        <div className="ws-setting-row">
          <div>
            <b>Data mode</b>
            <small>Connected to local FastAPI backend &amp; demonstration telemetry</small>
          </div>
          <span className="ws-badge">ACTIVE</span>
        </div>
      </section>
    </>
  );
}

function Generic({ title, desc, href, label }) {
  return (
    <>
      <PageTitle eyebrow="INVESTIGATION MODULE" title={title} desc={desc} />
      <section className="ws-panel ws-empty">
        <div className="ws-bot-icon"><ShieldCheck size={25} /></div>
        <h2>{title} workspace</h2>
        <p>This section is connected to the existing CryptoTrace project modules. Use the action below to open the current workflow.</p>
        <a className="ws-primary" href={href}>
          {label}
          <ArrowUpRight size={15} />
        </a>
      </section>
    </>
  );
}

export default function Workspace({ route }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [theme, setTheme] = useState(() => getStoredTheme());
  const user = useMemo(() => getSessionUser(), []);

  function handleThemeChange(next) {
    setTheme(applyTheme(next));
  }

  function handleSignOut() {
    try {
      localStorage.removeItem('ct-session');
    } catch {
      // Ignore storage errors
    }
    window.location.hash = '#/';
  }

  const active = allNavItems.find((n) => n[0] === route) || allNavItems[0];

  let content;
  if (route === '#/investigator') content = <Dashboard />;
  else if (route === '#/transactions') content = <Explorer />;
  else if (route === '#/network') content = <NetworkPage />;
  else if (route === '#/assistant') content = <Assistant />;
  else if (route === '#/evidence') content = <Evidence />;
  else if (route === '#/settings') {
    content = <SettingsPage user={user} theme={theme} onThemeChange={handleThemeChange} />;
  } else if (route === '#/wallet-tracing') content = <WalletTracing />;
  else if (route === '#/risk-analysis') content = <RiskAnalysisModule onSignOut={handleSignOut} />;
  else if (route === '#/fraud-reporting') content = <FraudReporting />;
  else if (route === '#/admin') content = <InvestigatorDashboard onExit={handleSignOut} />;
  else {
    content = (
      <Generic
        title="Fraud reports"
        desc="Submit and review suspicious wallet reports."
        href="#/fraud-reporting"
        label="Open fraud reporting"
      />
    );
  }

  return (
    <div className="ws-shell">
      <aside className={`ws-sidebar ${mobileOpen ? 'open' : ''}`}>
        <a href="#/investigator" className="ws-brand">
          <span><ShieldCheck size={20} /></span>
          <b>CryptoTrace <em>AI</em></b>
        </a>

        {navGroups.map((group) => (
          <div className="ws-nav-group" key={group.label}>
            <div className="ws-side-label">{group.label}</div>
            {group.items.map(([href, label, Icon]) => (
              <a
                key={href}
                href={href}
                onClick={() => setMobileOpen(false)}
                className={`ws-side-link ${active[0] === href ? 'selected' : ''}`}
              >
                <Icon size={16} />
                {label}
              </a>
            ))}
          </div>
        ))}

        <div className="ws-side-bottom">
          <div className="ws-demo">
            <span className="ws-online" /> Forensic Workspace
            <small>{user.role}</small>
          </div>
          <a className="ws-side-link" href="#/" onClick={handleSignOut}>
            <X size={16} /> Sign out
          </a>
        </div>
      </aside>

      <main className="ws-main">
        <header className="ws-topbar">
          <button
            type="button"
            className="ws-menu"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle navigation"
          >
            <Menu size={19} />
          </button>
          <div className="ws-breadcrumb">
            Workspace <ChevronRight size={14} />
            <b>{active[1]}</b>
          </div>
          <div className="ws-top-actions">
            <div className="ct-theme-switcher" role="group" aria-label="Theme selector">
              {THEMES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  className={`ct-theme-btn ${theme === item.id ? 'active' : ''}`}
                  onClick={() => handleThemeChange(item.id)}
                  title={item.label}
                >
                  <span className="ct-theme-swatch" style={{ background: item.swatch }} />
                  <span className="ct-theme-label">{item.label.split(' ')[0]}</span>
                </button>
              ))}
            </div>
            <span className="ws-status"><i /> Systems operational</span>
            <button type="button" className="ws-icon-btn" aria-label="Notifications">
              <Bell size={17} />
            </button>
            <div className="ws-user" title={`${user.name} (${user.role})`}>
              {user.initials}
            </div>
          </div>
        </header>

        <div key={route} className="ws-page">
          {content}
        </div>

        <footer className="ws-footer">
          CryptoTrace AI <span>Educational prototype · Verify all findings independently</span>
        </footer>
      </main>

      {mobileOpen && (
        <button
          type="button"
          className="ws-scrim"
          onClick={() => setMobileOpen(false)}
          aria-label="Close navigation"
        />
      )}
    </div>
  );
}
