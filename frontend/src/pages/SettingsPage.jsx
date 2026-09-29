import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { 
  Settings, 
  User, 
  ShieldCheck, 
  KeyRound, 
  Bell, 
  Sliders, 
  Globe, 
  Database, 
  Info, 
  CheckCircle2, 
  Cpu, 
  Check, 
  X, 
  ExternalLink,
  Lock
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

export default function SettingsPage({ onNavigate }) {
  const { officer } = useAuth();

  // Notification Preferences (Persisted in localStorage)
  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem("finexa_notifications");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return {
      assessment_updates: true,
      high_risk_alerts: true,
      system_updates: true
    };
  });

  // App Preferences (Persisted in localStorage)
  const [appPrefs, setAppPrefs] = useState(() => {
    const saved = localStorage.getItem("finexa_app_prefs");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return {
      appearance: "light",
      currency: "INR",
      dateFormat: "DD/MM/YYYY",
      language: "en-IN"
    };
  });

  const [notifSaved, setNotifSaved] = useState(false);
  const [prefSaved, setPrefSaved] = useState(false);

  // Password Modal State
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [pwForm, setPwForm] = useState({ current_password: "", new_password: "", confirm_password: "" });
  const [pwLoading, setPwLoading] = useState(false);
  const [pwSuccess, setPwSuccess] = useState("");
  const [pwError, setPwError] = useState("");

  // Lock body scroll and listen for Escape key when modal is open
  useEffect(() => {
    if (!showPasswordModal) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setShowPasswordModal(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [showPasswordModal]);

  const handleToggleNotification = (key) => {
    const updated = { ...notifications, [key]: !notifications[key] };
    setNotifications(updated);
    localStorage.setItem("finexa_notifications", JSON.stringify(updated));
    setNotifSaved(true);
    setTimeout(() => setNotifSaved(false), 2000);
  };

  const handlePrefChange = (key, value) => {
    const updated = { ...appPrefs, [key]: value };
    setAppPrefs(updated);
    localStorage.setItem("finexa_app_prefs", JSON.stringify(updated));
    setPrefSaved(true);
    setTimeout(() => setPrefSaved(false), 2000);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    setPwError("");
    setPwSuccess("");

    if (pwForm.new_password.length < 6) {
      setPwError("New password must be at least 6 characters long.");
      return;
    }
    if (pwForm.new_password !== pwForm.confirm_password) {
      setPwError("New password and confirmation password do not match.");
      return;
    }

    setPwLoading(true);
    try {
      await api.changePassword(pwForm);
      setPwSuccess("Password updated successfully.");
      setPwForm({ current_password: "", new_password: "", confirm_password: "" });
      setTimeout(() => {
        setShowPasswordModal(false);
        setPwSuccess("");
      }, 1500);
    } catch (err) {
      setPwError(err.message || "Failed to update password.");
    } finally {
      setPwLoading(false);
    }
  };

  return (
    <div className="page-body animate-fade-in" style={{ maxWidth: 960 }}>
      {/* Settings Header */}
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.35rem" }}>
          <Settings size={26} color="var(--primary-600)" />
          <h1 style={{ fontSize: "1.85rem", fontWeight: 800, color: "var(--slate-900)", margin: 0 }}>
            Settings
          </h1>
        </div>
        <p style={{ fontSize: "0.88rem", color: "var(--text-muted)", margin: 0 }}>
          Manage platform preferences, security, and inspect AI risk model governance.
        </p>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "2rem" }}>
        {/* =======================================================
            SECTION 1: ACCOUNT & SECURITY
        ======================================================= */}
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.85rem" }}>
            <Lock size={18} color="var(--primary-600)" />
            <h2 style={{ fontSize: "1.15rem", fontWeight: 800, color: "var(--slate-900)", margin: 0 }}>
              Account &amp; Security
            </h2>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            {/* Officer Profile Summary Card */}
            <div className="finexa-card" style={{ padding: "1.25rem 1.5rem" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                  <div style={{
                    width: 50,
                    height: 50,
                    borderRadius: "50%",
                    background: "linear-gradient(135deg, var(--primary-600) 0%, var(--primary-700) 100%)",
                    color: "#ffffff",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontWeight: 800,
                    fontSize: "1.2rem"
                  }}>
                    {officer?.name ? officer.name.charAt(0) : "A"}
                  </div>
                  <div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <h3 style={{ fontSize: "1.1rem", fontWeight: 700, margin: 0 }}>
                        {officer?.name || "Alexander Wright"}
                      </h3>
                      <span className="mono-tag" style={{ fontSize: "0.7rem", background: "var(--slate-100)", color: "var(--slate-700)", padding: "0.1rem 0.4rem", borderRadius: 4 }}>
                        {officer?.employee_id || "EMP-2026"}
                      </span>
                    </div>
                    <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", margin: "0.15rem 0 0 0" }}>
                      {officer?.role || "Loan Officer"} • {officer?.email || "officer@finexa.ai"}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate("profile")}
                  className="btn btn-secondary btn-sm"
                >
                  <User size={14} /> View Full Profile <ExternalLink size={13} />
                </button>
              </div>
            </div>

            {/* Security Controls Grid */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1rem" }}>
              {/* Password Management */}
              <div className="finexa-card" style={{ padding: "1.25rem", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                    <strong style={{ fontSize: "0.95rem", color: "var(--slate-900)" }}>Password</strong>
                    <span className="badge badge-emerald" style={{ fontSize: "0.68rem" }}>Protected</span>
                  </div>
                  <p style={{ fontSize: "0.82rem", color: "var(--slate-600)", margin: 0, lineHeight: 1.4 }}>
                    Change your workstation password to maintain bank security compliance.
                  </p>
                </div>
                <div style={{ marginTop: "1rem" }}>
                  <button
                    type="button"
                    onClick={() => {
                      setPwError("");
                      setPwSuccess("");
                      setPwForm({ current_password: "", new_password: "", confirm_password: "" });
                      setShowPasswordModal(true);
                    }}
                    className="btn btn-secondary btn-sm"
                  >
                    <KeyRound size={14} /> Change Password
                  </button>
                </div>
              </div>

              {/* Two-Factor Authentication */}
              <div className="finexa-card" style={{ padding: "1.25rem", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                    <strong style={{ fontSize: "0.95rem", color: "var(--slate-900)" }}>Two-Factor Auth</strong>
                    <span className="badge badge-neutral" style={{ fontSize: "0.68rem" }}>SSO Managed</span>
                  </div>
                  <p style={{ fontSize: "0.82rem", color: "var(--slate-600)", margin: 0, lineHeight: 1.4 }}>
                    Secondary verification is enforced automatically by your institutional Active Directory / SSO gateway.
                  </p>
                </div>
                <div style={{ marginTop: "1rem", fontSize: "0.75rem", color: "var(--text-muted)" }}>
                  Enterprise Policy: Managed
                </div>
              </div>

              {/* Active Sessions */}
              <div className="finexa-card" style={{ padding: "1.25rem", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                    <strong style={{ fontSize: "0.95rem", color: "var(--slate-900)" }}>Active Sessions</strong>
                    <span className="badge badge-emerald" style={{ fontSize: "0.68rem" }}>1 Online</span>
                  </div>
                  <p style={{ fontSize: "0.82rem", color: "var(--slate-600)", margin: 0, lineHeight: 1.4 }}>
                    Current session active on local workstation ({officer?.employee_id || "EMP-2026"}).
                  </p>
                </div>
                <div style={{ marginTop: "1rem", fontSize: "0.75rem", color: "var(--slate-500)", fontFamily: "var(--font-mono)" }}>
                  Host: 127.0.0.1 • TLS 1.3
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* =======================================================
            SECTION 2: APPLICATION PREFERENCES
        ======================================================= */}
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.85rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Sliders size={18} color="var(--primary-600)" />
              <h2 style={{ fontSize: "1.15rem", fontWeight: 800, color: "var(--slate-900)", margin: 0 }}>
                Application Preferences
              </h2>
            </div>
            {prefSaved && (
              <span style={{ fontSize: "0.78rem", color: "var(--emerald-600)", fontWeight: 700 }}>
                ✓ Preferences Saved
              </span>
            )}
          </div>

          <div className="finexa-card">
            <div className="form-grid-3" style={{ rowGap: "1.25rem" }}>
              {/* Currency */}
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Currency Symbol</label>
                <select
                  className="form-select"
                  value={appPrefs.currency}
                  onChange={(e) => handlePrefChange("currency", e.target.value)}
                >
                  <option value="INR">INR (₹) — Indian Rupee (Default)</option>
                  <option value="USD">USD ($) — US Dollar</option>
                  <option value="EUR">EUR (€) — Euro</option>
                </select>
              </div>

              {/* Date Format */}
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Date Format</label>
                <select
                  className="form-select"
                  value={appPrefs.dateFormat}
                  onChange={(e) => handlePrefChange("dateFormat", e.target.value)}
                >
                  <option value="DD/MM/YYYY">DD/MM/YYYY (Standard)</option>
                  <option value="YYYY-MM-DD">YYYY-MM-DD (ISO)</option>
                  <option value="MM/DD/YYYY">MM/DD/YYYY (US)</option>
                </select>
              </div>

              {/* Language */}
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label">Language / Locale</label>
                <select
                  className="form-select"
                  value={appPrefs.language}
                  onChange={(e) => handlePrefChange("language", e.target.value)}
                >
                  <option value="en-IN">English (India)</option>
                  <option value="en-US">English (US)</option>
                  <option value="en-GB">English (UK)</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* =======================================================
            SECTION 3: NOTIFICATION SETTINGS
        ======================================================= */}
        <div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.85rem" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Bell size={18} color="var(--primary-600)" />
              <h2 style={{ fontSize: "1.15rem", fontWeight: 800, color: "var(--slate-900)", margin: 0 }}>
                Notification Preferences
              </h2>
            </div>
            {notifSaved && (
              <span style={{ fontSize: "0.78rem", color: "var(--emerald-600)", fontWeight: 700 }}>
                ✓ Notifications Saved
              </span>
            )}
          </div>

          <div className="finexa-card" style={{ padding: "0.75rem 1.5rem" }}>
            <div style={{ display: "flex", flexDirection: "column" }}>
              {/* Assessment Updates */}
              <div style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "1rem 0",
                borderBottom: "1px solid var(--border-subtle)"
              }}>
                <div>
                  <strong style={{ fontSize: "0.92rem", color: "var(--slate-900)", display: "block" }}>
                    Assessment Updates
                  </strong>
                  <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                    Receive notifications when new credit risk assessments are submitted or finalized.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleNotification("assessment_updates")}
                  style={{
                    width: 48,
                    height: 26,
                    borderRadius: 9999,
                    background: notifications.assessment_updates ? "var(--primary-600)" : "var(--slate-300)",
                    position: "relative",
                    border: "none",
                    cursor: "pointer",
                    transition: "background 0.2s"
                  }}
                >
                  <span style={{
                    position: "absolute",
                    top: 3,
                    left: notifications.assessment_updates ? 25 : 3,
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    background: "#ffffff",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                    transition: "left 0.2s"
                  }} />
                </button>
              </div>

              {/* High Risk Alerts */}
              <div style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "1rem 0",
                borderBottom: "1px solid var(--border-subtle)"
              }}>
                <div>
                  <strong style={{ fontSize: "0.92rem", color: "var(--slate-900)", display: "block" }}>
                    High Risk Alerts
                  </strong>
                  <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                    Trigger immediate alerts when an applicant risk probability exceeds 35% default threshold.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleNotification("high_risk_alerts")}
                  style={{
                    width: 48,
                    height: 26,
                    borderRadius: 9999,
                    background: notifications.high_risk_alerts ? "var(--primary-600)" : "var(--slate-300)",
                    position: "relative",
                    border: "none",
                    cursor: "pointer",
                    transition: "background 0.2s"
                  }}
                >
                  <span style={{
                    position: "absolute",
                    top: 3,
                    left: notifications.high_risk_alerts ? 25 : 3,
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    background: "#ffffff",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                    transition: "left 0.2s"
                  }} />
                </button>
              </div>

              {/* System Updates */}
              <div style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "1rem 0"
              }}>
                <div>
                  <strong style={{ fontSize: "0.92rem", color: "var(--slate-900)", display: "block" }}>
                    System &amp; Model Updates
                  </strong>
                  <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
                    Receive advisories when model calibration benchmarks or dataset seeds are refreshed.
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleNotification("system_updates")}
                  style={{
                    width: 48,
                    height: 26,
                    borderRadius: 9999,
                    background: notifications.system_updates ? "var(--primary-600)" : "var(--slate-300)",
                    position: "relative",
                    border: "none",
                    cursor: "pointer",
                    transition: "background 0.2s"
                  }}
                >
                  <span style={{
                    position: "absolute",
                    top: 3,
                    left: notifications.system_updates ? 25 : 3,
                    width: 20,
                    height: 20,
                    borderRadius: "50%",
                    background: "#ffffff",
                    boxShadow: "0 1px 3px rgba(0,0,0,0.2)",
                    transition: "left 0.2s"
                  }} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* =======================================================
            SECTION 4: AI & RESPONSIBLE LENDING STATUS
        ======================================================= */}
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.85rem" }}>
            <Cpu size={18} color="var(--primary-600)" />
            <h2 style={{ fontSize: "1.15rem", fontWeight: 800, color: "var(--slate-900)", margin: 0 }}>
              AI &amp; Responsible Lending Governance
            </h2>
          </div>

          <div className="finexa-card" style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
            <p style={{ fontSize: "0.85rem", color: "var(--slate-600)", margin: 0, lineHeight: 1.5 }}>
              Institutional risk governance policies active across the lending pipeline. These compliance controls ensure ethical, calibrated, and explainable credit determinations.
            </p>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))", gap: "0.75rem" }}>
              <div style={{ padding: "0.85rem 1rem", background: "var(--emerald-50)", border: "1px solid var(--emerald-200)", borderRadius: "var(--radius-md)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <strong style={{ fontSize: "0.88rem", color: "var(--emerald-900)", display: "block" }}>SHAP Explainability</strong>
                  <span style={{ fontSize: "0.72rem", color: "var(--emerald-700)" }}>TreeExplainer Feature Attribution</span>
                </div>
                <span className="badge badge-emerald" style={{ fontSize: "0.68rem" }}>Active</span>
              </div>

              <div style={{ padding: "0.85rem 1rem", background: "var(--emerald-50)", border: "1px solid var(--emerald-200)", borderRadius: "var(--radius-md)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <strong style={{ fontSize: "0.88rem", color: "var(--emerald-900)", display: "block" }}>Anomaly Detection</strong>
                  <span style={{ fontSize: "0.72rem", color: "var(--emerald-700)" }}>Isolation Forest Outlier Screen</span>
                </div>
                <span className="badge badge-emerald" style={{ fontSize: "0.68rem" }}>Active</span>
              </div>

              <div style={{ padding: "0.85rem 1rem", background: "var(--emerald-50)", border: "1px solid var(--emerald-200)", borderRadius: "var(--radius-md)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <strong style={{ fontSize: "0.88rem", color: "var(--emerald-900)", display: "block" }}>Fairness Analysis</strong>
                  <span style={{ fontSize: "0.72rem", color: "var(--emerald-700)" }}>Demographic Parity Audited</span>
                </div>
                <span className="badge badge-emerald" style={{ fontSize: "0.68rem" }}>Active</span>
              </div>

              <div style={{ padding: "0.85rem 1rem", background: "var(--emerald-50)", border: "1px solid var(--emerald-200)", borderRadius: "var(--radius-md)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <strong style={{ fontSize: "0.88rem", color: "var(--emerald-900)", display: "block" }}>Probability Calibration</strong>
                  <span style={{ fontSize: "0.72rem", color: "var(--emerald-700)" }}>Brier Score Metric (0.1652)</span>
                </div>
                <span className="badge badge-emerald" style={{ fontSize: "0.68rem" }}>Active</span>
              </div>

              <div style={{ padding: "0.85rem 1rem", background: "var(--emerald-50)", border: "1px solid var(--emerald-200)", borderRadius: "var(--radius-md)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <strong style={{ fontSize: "0.88rem", color: "var(--emerald-900)", display: "block" }}>Stability Analysis</strong>
                  <span style={{ fontSize: "0.72rem", color: "var(--emerald-700)" }}>5-Fold Stratified Validation</span>
                </div>
                <span className="badge badge-emerald" style={{ fontSize: "0.68rem" }}>Active</span>
              </div>

              <div style={{ padding: "0.85rem 1rem", background: "var(--emerald-50)", border: "1px solid var(--emerald-200)", borderRadius: "var(--radius-md)", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div>
                  <strong style={{ fontSize: "0.88rem", color: "var(--emerald-900)", display: "block" }}>Human-in-the-Loop</strong>
                  <span style={{ fontSize: "0.72rem", color: "var(--emerald-700)" }}>Officer Sign-Off Mandatory</span>
                </div>
                <span className="badge badge-emerald" style={{ fontSize: "0.68rem" }}>Active</span>
              </div>
            </div>

            {/* Institutional Compliance Notice */}
            <div style={{ padding: "1rem", background: "var(--slate-50)", border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-md)", display: "flex", alignItems: "flex-start", gap: "0.6rem", marginTop: "0.5rem" }}>
              <Info size={18} color="var(--primary-600)" style={{ marginTop: 2, flexShrink: 0 }} />
              <p style={{ fontSize: "0.8rem", color: "var(--slate-700)", margin: 0, lineHeight: 1.45 }}>
                All automated AI recommendations are strictly advisory decision-support tools. Credit extensions, interest concessions, and adverse determinations require explicit authorization by a certified financial officer.
              </p>
            </div>
          </div>
        </div>

        {/* =======================================================
            SECTION 5: ABOUT FINEXA AI
        ======================================================= */}
        <div className="finexa-card" style={{ background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)", color: "#ffffff" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: "1rem" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.25rem" }}>
                <h3 style={{ fontSize: "1.2rem", fontWeight: 800, color: "#ffffff", margin: 0 }}>
                  FINEXA AI
                </h3>
                <span style={{ fontSize: "0.7rem", background: "var(--primary-600)", color: "#ffffff", padding: "0.1rem 0.45rem", borderRadius: 4, fontWeight: 700 }}>
                  v2.4.0 Enterprise
                </span>
              </div>
              <p style={{ fontSize: "0.82rem", color: "var(--slate-300)", margin: "0 0 1rem 0" }}>
                AI-Powered Credit Risk Assessment &amp; Responsible Lending Platform
              </p>
              <div style={{ display: "flex", flexWrap: "wrap", gap: "0.6rem", fontSize: "0.75rem", color: "var(--slate-400)" }}>
                <span>• XGBoost 3.4.1</span>
                <span>• SHAP 0.52.0</span>
                <span>• scikit-learn 1.4.0</span>
                <span>• FastAPI 0.110.0</span>
                <span>• SQLite ORM</span>
              </div>
            </div>
            <div style={{ fontSize: "0.75rem", color: "var(--slate-400)", textAlign: "right" }}>
              <div>© 2026 Finexa Financial Technologies</div>
              <div>Institutional Lending Protocol</div>
            </div>
          </div>
        </div>
      </div>

      {/* Password Change Modal - Mounted at document.body via createPortal for true fullscreen backdrop and perfect centering */}
      {showPasswordModal && createPortal(
        <div
          role="dialog"
          aria-modal="true"
          className="animate-fade-in"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(15, 23, 42, 0.65)",
            backdropFilter: "blur(6px)",
            WebkitBackdropFilter: "blur(6px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 999999,
            padding: "1.5rem"
          }}
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowPasswordModal(false);
          }}
        >
          <div
            className="animate-fade-in"
            style={{
              background: "#ffffff",
              borderRadius: "var(--radius-xl)",
              padding: "2rem",
              maxWidth: 440,
              width: "100%",
              boxShadow: "0 25px 50px -12px rgba(15, 23, 42, 0.25)",
              border: "1px solid var(--border-subtle)",
              position: "relative",
              color: "var(--text-primary)"
            }}
          >
            <button
              type="button"
              onClick={() => setShowPasswordModal(false)}
              aria-label="Close"
              style={{
                position: "absolute",
                top: "1.25rem",
                right: "1.25rem",
                background: "transparent",
                border: "none",
                cursor: "pointer",
                color: "var(--slate-400)",
                padding: "0.25rem",
                borderRadius: "var(--radius-sm)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center"
              }}
              onMouseEnter={(e) => e.currentTarget.style.color = "var(--slate-700)"}
              onMouseLeave={(e) => e.currentTarget.style.color = "var(--slate-400)"}
            >
              <X size={18} />
            </button>

            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "1.25rem" }}>
              <KeyRound size={22} color="var(--primary-600)" />
              <h3 style={{ fontSize: "1.2rem", fontWeight: 800, color: "var(--slate-900)", margin: 0 }}>
                Change Account Password
              </h3>
            </div>

            {pwSuccess && (
              <div style={{ padding: "0.75rem", background: "var(--emerald-50)", color: "var(--emerald-800)", borderRadius: 6, fontSize: "0.85rem", marginBottom: "1rem", fontWeight: 600 }}>
                ✓ {pwSuccess}
              </div>
            )}

            {pwError && (
              <div style={{ padding: "0.75rem", background: "var(--rose-50)", color: "var(--rose-800)", borderRadius: 6, fontSize: "0.85rem", marginBottom: "1rem", fontWeight: 600 }}>
                ⚠ {pwError}
              </div>
            )}

            <form onSubmit={handlePasswordChange}>
              <div className="form-group">
                <label className="form-label">Current Password *</label>
                <input
                  type="password"
                  className="form-input"
                  value={pwForm.current_password}
                  onChange={(e) => setPwForm({ ...pwForm, current_password: e.target.value })}
                  placeholder="Enter current password"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">New Password (min. 6 chars) *</label>
                <input
                  type="password"
                  className="form-input"
                  value={pwForm.new_password}
                  onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })}
                  placeholder="Enter new password"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Confirm New Password *</label>
                <input
                  type="password"
                  className="form-input"
                  value={pwForm.confirm_password}
                  onChange={(e) => setPwForm({ ...pwForm, confirm_password: e.target.value })}
                  placeholder="Confirm new password"
                  required
                />
              </div>

              <div style={{ display: "flex", gap: "0.75rem", marginTop: "1.5rem" }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  style={{ flex: 1 }}
                  onClick={() => setShowPasswordModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ flex: 1 }}
                  disabled={pwLoading}
                >
                  {pwLoading ? "Updating..." : "Update Password"}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
