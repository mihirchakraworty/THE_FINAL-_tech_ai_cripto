import { useState, useEffect, useMemo } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
} from "lucide-react";

import AuthShowcase from "./components/AuthShowcase";
import { applyTheme, getStoredTheme } from "./utils/theme";
import "./AuthPages.css";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const REMEMBER_EMAIL_KEY = "ct-remember-email";

function resolveAuthMode(hash) {
  if (hash === "#signup") return "signup";
  if (hash === "#forgot-password") return "forgot";
  return "login";
}

function getPasswordStrength(value) {
  if (!value) return { score: 0, label: "", level: "" };
  let score = 0;
  if (value.length >= 8) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/\d/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value)) score += 1;

  if (score <= 1) return { score: 1, label: "Weak", level: "weak" };
  if (score === 2) return { score: 2, label: "Fair", level: "fair" };
  if (score === 3) return { score: 3, label: "Good", level: "good" };
  return { score: 4, label: "Strong", level: "strong" };
}

function getRememberedEmail() {
  try {
    return localStorage.getItem(REMEMBER_EMAIL_KEY) || "";
  } catch {
    return "";
  }
}

export default function LoginHome() {
  const [authMode, setAuthMode] = useState(() =>
    resolveAuthMode(typeof window !== "undefined" ? window.location.hash : "")
  );
  const [theme, setTheme] = useState(() => getStoredTheme());

  // Shared & Login state
  const [email, setEmail] = useState(() => getRememberedEmail());
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(() => Boolean(getRememberedEmail()));
  const [showPassword, setShowPassword] = useState(false);

  // Signup-specific state
  const [fullName, setFullName] = useState("");
  const [organization, setOrganization] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  // Submission & feedback state
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });

  const strength = useMemo(() => getPasswordStrength(password), [password]);

  useEffect(() => {
    function handleHashChange() {
      setAuthMode(resolveAuthMode(window.location.hash));
      setStatus({ type: "", text: "" });
      setPassword("");
      setConfirmPassword("");
      setShowPassword(false);
      setShowConfirmPassword(false);
    }
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  function handleThemeChange(nextTheme) {
    setTheme(applyTheme(nextTheme));
  }

  function switchMode(mode) {
    setAuthMode(mode);
    setStatus({ type: "", text: "" });
    setPassword("");
    setConfirmPassword("");
    if (mode === "signup") window.location.hash = "#signup";
    else if (mode === "forgot") window.location.hash = "#forgot-password";
    else window.location.hash = "#/";
  }

  function startWorkspaceSession({ userEmail, userName, userOrg, userRole }) {
    // Store only non-sensitive session metadata; never store plaintext passwords.
    try {
      if (rememberMe && userEmail) {
        localStorage.setItem(REMEMBER_EMAIL_KEY, userEmail);
      } else {
        localStorage.removeItem(REMEMBER_EMAIL_KEY);
      }
      localStorage.setItem(
        "ct-session",
        JSON.stringify({
          email: userEmail,
          name: userName || "Investigator",
          organization: userOrg || "CryptoTrace Forensics",
          role: userRole || "Lead Investigator",
          loggedInAt: new Date().toISOString(),
        })
      );
    } catch {
      // Ignore storage access restrictions
    }
    window.location.hash = "#/investigator";
  }

  function handleLoginSubmit(event) {
    event.preventDefault();
    setStatus({ type: "", text: "" });

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setStatus({ type: "error", text: "Please enter your email address." });
      return;
    }
    if (!EMAIL_REGEX.test(trimmedEmail)) {
      setStatus({ type: "error", text: "Please enter a valid email address." });
      return;
    }
    if (!password) {
      setStatus({ type: "error", text: "Please enter your password." });
      return;
    }
    if (password.length < 6) {
      setStatus({
        type: "error",
        text: "Password must be at least 6 characters.",
      });
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      const derivedName = trimmedEmail
        .split("@")[0]
        .replace(/[._-]+/g, " ")
        .replace(/\b\w/g, (c) => c.toUpperCase());
      startWorkspaceSession({
        userEmail: trimmedEmail,
        userName: derivedName,
        userRole: "Lead Investigator",
      });
    }, 450);
  }

  function handleSignupSubmit(event) {
    event.preventDefault();
    setStatus({ type: "", text: "" });

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName) {
      setStatus({ type: "error", text: "Please enter your full name." });
      return;
    }
    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      setStatus({ type: "error", text: "Please enter a valid email address." });
      return;
    }
    if (password.length < 8) {
      setStatus({
        type: "error",
        text: "Password must be at least 8 characters.",
      });
      return;
    }
    if (password !== confirmPassword) {
      setStatus({
        type: "error",
        text: "Passwords do not match. Please re-enter.",
      });
      return;
    }
    if (!acceptedTerms) {
      setStatus({
        type: "error",
        text: "Please accept the Terms and Conditions to continue.",
      });
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      startWorkspaceSession({
        userEmail: trimmedEmail,
        userName: trimmedName,
        userOrg: organization.trim() || undefined,
        userRole: "Investigator",
      });
    }, 500);
  }

  function handleForgotSubmit(event) {
    event.preventDefault();
    setStatus({ type: "", text: "" });

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail)) {
      setStatus({ type: "error", text: "Please enter a valid email address." });
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setStatus({
        type: "success",
        text: `Recovery request validated for ${trimmedEmail}. Connect an SMTP/auth backend endpoint to dispatch live reset emails.`,
      });
    }, 450);
  }

  function handleDemoAccess() {
    setStatus({ type: "", text: "" });
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      startWorkspaceSession({
        userEmail: "investigator@cryptotrace.ai",
        userName: "Maya Lin",
        userOrg: "CryptoTrace Forensics Unit",
        userRole: "Lead Investigator",
      });
    }, 300);
  }

  return (
    <div className="ct-auth-page">
      <div className="ct-split-layout">
        {/* Left Section (55-60%): Product Showcase */}
        <AuthShowcase theme={theme} onThemeChange={handleThemeChange} />

        {/* Right Section (40-45%): Authentication Card */}
        <section className="ct-auth-panel" aria-label="Authentication">
          <div key={authMode} className="ct-auth-card">
            {authMode === "login" && (
              <>
                <div className="ct-card-header">
                  <div className="ct-card-icon">
                    <LockKeyhole size={20} />
                  </div>
                  <h2>Welcome Back!</h2>
                  <p>Sign in to your CryptoTrace AI workspace.</p>
                </div>

                <form
                  className="ct-form"
                  onSubmit={handleLoginSubmit}
                  noValidate
                >
                  <div className="ct-field">
                    <label htmlFor="login-email">Email Address</label>
                    <div className="ct-input-wrap">
                      <Mail size={16} className="ct-input-icon" />
                      <input
                        id="login-email"
                        type="email"
                        placeholder="name@company.com"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="ct-field">
                    <div className="ct-field-top">
                      <label htmlFor="login-password">Password</label>
                      <button
                        type="button"
                        className="ct-inline-link"
                        onClick={() => switchMode("forgot")}
                      >
                        Forgot Password?
                      </button>
                    </div>
                    <div className="ct-input-wrap">
                      <LockKeyhole size={16} className="ct-input-icon" />
                      <input
                        id="login-password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter your password"
                        autoComplete="current-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="ct-eye-btn"
                        onClick={() => setShowPassword((p) => !p)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                      >
                        {showPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="ct-remember-row">
                    <label className="ct-check-label">
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={(e) => setRememberMe(e.target.checked)}
                      />
                      <span>Remember me</span>
                    </label>
                    <span className="ct-secure-pill">
                      <ShieldCheck size={14} /> TLS Encrypted
                    </span>
                  </div>

                  {status.text && (
                    <div
                      className={`ct-alert ${status.type}`}
                      role="status"
                      aria-live="polite"
                    >
                      {status.type === "error" ? (
                        <AlertCircle size={16} />
                      ) : (
                        <CheckCircle2 size={16} />
                      )}
                      <span>{status.text}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="ct-primary-btn"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 size={17} className="ct-spin" />
                        <span>Signing in...</span>
                      </>
                    ) : (
                      <>
                        <span>Sign In</span>
                        <ArrowRight size={17} />
                      </>
                    )}
                  </button>
                </form>

                <div className="ct-or-divider">
                  <span>OR</span>
                </div>

                <button
                  type="button"
                  className="ct-secondary-btn"
                  onClick={handleDemoAccess}
                  disabled={loading}
                >
                  <Sparkles size={15} />
                  <span>Continue with Demo Investigator</span>
                </button>

                <p className="ct-card-footer-link">
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    className="ct-inline-link"
                    onClick={() => switchMode("signup")}
                  >
                    Create Account
                  </button>
                </p>
              </>
            )}

            {authMode === "signup" && (
              <>
                <div className="ct-card-header">
                  <div className="ct-card-icon">
                    <User size={20} />
                  </div>
                  <h2>Create Account</h2>
                  <p>Launch your CryptoTrace AI investigation workspace.</p>
                </div>

                <form
                  className="ct-form"
                  onSubmit={handleSignupSubmit}
                  noValidate
                >
                  <div className="ct-field">
                    <label htmlFor="signup-name">Full Name</label>
                    <div className="ct-input-wrap">
                      <User size={16} className="ct-input-icon" />
                      <input
                        id="signup-name"
                        type="text"
                        placeholder="Maya Lin"
                        autoComplete="name"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="ct-field">
                    <label htmlFor="signup-email">Email Address</label>
                    <div className="ct-input-wrap">
                      <Mail size={16} className="ct-input-icon" />
                      <input
                        id="signup-email"
                        type="email"
                        placeholder="name@company.com"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="ct-field">
                    <label htmlFor="signup-org">
                      Organization Name <span className="ct-optional">(Optional)</span>
                    </label>
                    <div className="ct-input-wrap">
                      <Building2 size={16} className="ct-input-icon" />
                      <input
                        id="signup-org"
                        type="text"
                        placeholder="Forensics & Compliance Unit"
                        autoComplete="organization"
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                      />
                    </div>
                  </div>

                  <div className="ct-field">
                    <label htmlFor="signup-password">Password</label>
                    <div className="ct-input-wrap">
                      <LockKeyhole size={16} className="ct-input-icon" />
                      <input
                        id="signup-password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Minimum 8 characters"
                        autoComplete="new-password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="ct-eye-btn"
                        onClick={() => setShowPassword((p) => !p)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                      >
                        {showPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>

                    {password && (
                      <div className="ct-strength-wrap" aria-live="polite">
                        <div className="ct-strength-bars">
                          {[1, 2, 3, 4].map((step) => (
                            <span
                              key={step}
                              className={
                                step <= strength.score
                                  ? `filled ${strength.level}`
                                  : ""
                              }
                            />
                          ))}
                        </div>
                        <small className={`ct-strength-text ${strength.level}`}>
                          {strength.label}
                        </small>
                      </div>
                    )}
                  </div>

                  <div className="ct-field">
                    <label htmlFor="signup-confirm">Confirm Password</label>
                    <div className="ct-input-wrap">
                      <LockKeyhole size={16} className="ct-input-icon" />
                      <input
                        id="signup-confirm"
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Re-enter your password"
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                      />
                      <button
                        type="button"
                        className="ct-eye-btn"
                        onClick={() => setShowConfirmPassword((p) => !p)}
                        aria-label={
                          showConfirmPassword
                            ? "Hide confirm password"
                            : "Show confirm password"
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={16} />
                        ) : (
                          <Eye size={16} />
                        )}
                      </button>
                    </div>
                  </div>

                  <label className="ct-check-label ct-terms-check">
                    <input
                      type="checkbox"
                      checked={acceptedTerms}
                      onChange={(e) => setAcceptedTerms(e.target.checked)}
                    />
                    <span>
                      I agree to the{" "}
                      <a href="#terms" onClick={(e) => e.preventDefault()}>
                        Terms &amp; Conditions
                      </a>
                    </span>
                  </label>

                  {status.text && (
                    <div
                      className={`ct-alert ${status.type}`}
                      role="status"
                      aria-live="polite"
                    >
                      {status.type === "error" ? (
                        <AlertCircle size={16} />
                      ) : (
                        <CheckCircle2 size={16} />
                      )}
                      <span>{status.text}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="ct-primary-btn"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 size={17} className="ct-spin" />
                        <span>Creating account...</span>
                      </>
                    ) : (
                      <>
                        <span>Create Account</span>
                        <ArrowRight size={17} />
                      </>
                    )}
                  </button>
                </form>

                <p className="ct-card-footer-link">
                  Already have an account?{" "}
                  <button
                    type="button"
                    className="ct-inline-link"
                    onClick={() => switchMode("login")}
                  >
                    Sign In
                  </button>
                </p>
              </>
            )}

            {authMode === "forgot" && (
              <>
                <div className="ct-card-header">
                  <div className="ct-card-icon">
                    <KeyRound size={20} />
                  </div>
                  <h2>Reset Password</h2>
                  <p>
                    Enter your registered email to receive recovery
                    instructions.
                  </p>
                </div>

                <form
                  className="ct-form"
                  onSubmit={handleForgotSubmit}
                  noValidate
                >
                  <div className="ct-field">
                    <label htmlFor="forgot-email">Email Address</label>
                    <div className="ct-input-wrap">
                      <Mail size={16} className="ct-input-icon" />
                      <input
                        id="forgot-email"
                        type="email"
                        placeholder="name@company.com"
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </div>
                  </div>

                  {status.text && (
                    <div
                      className={`ct-alert ${status.type}`}
                      role="status"
                      aria-live="polite"
                    >
                      {status.type === "error" ? (
                        <AlertCircle size={16} />
                      ) : (
                        <CheckCircle2 size={16} />
                      )}
                      <span>{status.text}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="ct-primary-btn"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Loader2 size={17} className="ct-spin" />
                        <span>Sending link...</span>
                      </>
                    ) : (
                      <>
                        <span>Send Reset Link</span>
                        <ArrowRight size={17} />
                      </>
                    )}
                  </button>
                </form>

                <p className="ct-card-footer-link">
                  <button
                    type="button"
                    className="ct-back-link"
                    onClick={() => switchMode("login")}
                  >
                    <ArrowLeft size={14} />
                    <span>Back to Login</span>
                  </button>
                </p>
              </>
            )}
          </div>

          <p className="ct-auth-footnote">
            © 2026 CryptoTrace AI · Enterprise Blockchain Forensics
          </p>
        </section>
      </div>
    </div>
  );
}
