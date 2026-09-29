import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { 
  User, 
  Mail, 
  Phone, 
  Building2, 
  Briefcase, 
  ShieldCheck, 
  Lock, 
  Edit3, 
  CheckCircle2, 
  AlertCircle, 
  ArrowRight,
  KeyRound,
  X
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

export default function ProfilePage({ onNavigate }) {
  const { officer, updateOfficerProfile } = useAuth();
  
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  // Form State initialized with officer data
  const [formData, setFormData] = useState({
    name: officer?.name || "Alexander Wright",
    email: officer?.email || "officer@finexa.ai",
    branch: officer?.branch || "Metropolitan Commercial Lending Unit",
    department: officer?.department || "Retail Lending & Commercial Underwriting",
    phone: officer?.phone || "+91 98765 43210"
  });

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

  const handleEditToggle = () => {
    if (isEditing) {
      // Cancel edit mode -> reset form
      setFormData({
        name: officer?.name || "Alexander Wright",
        email: officer?.email || "officer@finexa.ai",
        branch: officer?.branch || "Metropolitan Commercial Lending Unit",
        department: officer?.department || "Retail Lending & Commercial Underwriting",
        phone: officer?.phone || "+91 98765 43210"
      });
      setErrorMsg("");
    }
    setIsEditing(!isEditing);
    setSuccessMsg("");
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!formData.name.trim()) {
      setErrorMsg("Full Name is required.");
      return;
    }
    if (!formData.email.trim() || !formData.email.includes("@")) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    setLoading(true);
    try {
      const updated = await api.updateProfile(formData);
      updateOfficerProfile(updated);
      setIsEditing(false);
      setSuccessMsg("Profile updated successfully.");
    } catch (err) {
      setErrorMsg(err.message || "Failed to update profile.");
    } finally {
      setLoading(false);
    }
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
      {/* Page Header */}
      <div style={{ marginBottom: "2rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.35rem" }}>
          <User size={26} color="var(--primary-600)" />
          <h1 style={{ fontSize: "1.85rem", fontWeight: 800, color: "var(--slate-900)", margin: 0 }}>
            My Profile
          </h1>
        </div>
        <p style={{ fontSize: "0.88rem", color: "var(--text-muted)", margin: 0 }}>
          Manage your FINEXA AI account and employee information.
        </p>
      </div>

      {/* Success Notification */}
      {successMsg && (
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "0.6rem",
          padding: "0.85rem 1.25rem",
          background: "var(--emerald-50)",
          border: "1px solid var(--emerald-200)",
          borderRadius: "var(--radius-md)",
          color: "var(--emerald-800)",
          fontSize: "0.88rem",
          fontWeight: 600,
          marginBottom: "1.5rem"
        }}>
          <CheckCircle2 size={18} color="var(--emerald-600)" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Error Notification */}
      {errorMsg && (
        <div style={{
          display: "flex",
          alignItems: "center",
          gap: "0.6rem",
          padding: "0.85rem 1.25rem",
          background: "var(--rose-50)",
          border: "1px solid var(--rose-200)",
          borderRadius: "var(--radius-md)",
          color: "var(--rose-800)",
          fontSize: "0.88rem",
          fontWeight: 600,
          marginBottom: "1.5rem"
        }}>
          <AlertCircle size={18} color="var(--rose-600)" />
          <span>{errorMsg}</span>
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: "1.75rem" }}>
        {/* Profile Hero Card */}
        <div className="finexa-card" style={{
          background: "linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)",
          border: "1.5px solid var(--border-subtle)"
        }}>
          <div style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "1.5rem"
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
              {/* Profile Avatar */}
              <div style={{
                width: 72,
                height: 72,
                borderRadius: "50%",
                background: "linear-gradient(135deg, var(--primary-600) 0%, var(--primary-800) 100%)",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontWeight: 800,
                fontSize: "1.8rem",
                boxShadow: "0 8px 16px rgba(37, 99, 235, 0.25)",
                border: "3px solid #ffffff"
              }}>
                {officer?.name ? officer.name.charAt(0) : "A"}
              </div>

              <div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.25rem" }}>
                  <h2 style={{ fontSize: "1.35rem", fontWeight: 800, color: "var(--slate-900)", margin: 0 }}>
                    {officer?.name || "Alexander Wright"}
                  </h2>
                  <span className="badge badge-emerald" style={{ fontSize: "0.68rem" }}>
                    <ShieldCheck size={13} /> Active
                  </span>
                </div>
                <p style={{ fontSize: "0.88rem", color: "var(--primary-700)", fontWeight: 600, margin: "0 0 0.35rem 0" }}>
                  {officer?.role || "Loan Officer"}
                </p>
                <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                  <span className="mono-tag" style={{ background: "var(--slate-100)", color: "var(--slate-800)", padding: "0.15rem 0.5rem", borderRadius: 4, fontWeight: 700 }}>
                    ID: {officer?.employee_id || "EMP-2026"}
                  </span>
                  <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                    • {officer?.branch || "Metropolitan Commercial Lending Unit"}
                  </span>
                </div>
              </div>
            </div>

            {/* Edit / Cancel Toggle Button */}
            <div>
              <button
                type="button"
                onClick={handleEditToggle}
                className={isEditing ? "btn btn-secondary" : "btn btn-primary"}
                style={{ padding: "0.6rem 1.15rem" }}
              >
                {isEditing ? (
                  <>Cancel Editing</>
                ) : (
                  <>
                    <Edit3 size={15} /> Edit Profile
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Employee Information Section */}
        <div className="finexa-card">
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem", borderBottom: "1px solid var(--border-subtle)", paddingBottom: "0.85rem" }}>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--slate-900)", margin: 0, display: "flex", alignItems: "center", gap: "0.5rem" }}>
              <Briefcase size={18} color="var(--primary-600)" />
              Employee Information
            </h3>
            {isEditing && (
              <span style={{ fontSize: "0.75rem", color: "var(--primary-600)", fontWeight: 600 }}>
                ✎ Edit Mode Active
              </span>
            )}
          </div>

          <form onSubmit={handleSaveProfile}>
            <div className="form-grid-2" style={{ rowGap: "1.25rem" }}>
              {/* Full Name */}
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <User size={14} color="var(--slate-500)" /> Full Name {isEditing && "*"}
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    className="form-input"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                  />
                ) : (
                  <div style={{ padding: "0.65rem 0.9rem", background: "var(--slate-50)", borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)", fontWeight: 700 }}>
                    {officer?.name || "Alexander Wright"}
                  </div>
                )}
              </div>

              {/* Employee ID (Read-only) */}
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <Lock size={13} color="var(--slate-400)" /> Employee ID (System Fixed)
                </label>
                <div style={{ padding: "0.65rem 0.9rem", background: "var(--slate-100)", borderRadius: "var(--radius-md)", border: "1px solid var(--slate-200)", fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--slate-700)" }}>
                  {officer?.employee_id || "EMP-2026"}
                </div>
              </div>

              {/* Official Role (Read-only) */}
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <Lock size={13} color="var(--slate-400)" /> Role / Designation
                </label>
                <div style={{ padding: "0.65rem 0.9rem", background: "var(--slate-100)", borderRadius: "var(--radius-md)", border: "1px solid var(--slate-200)", fontWeight: 600, color: "var(--slate-700)" }}>
                  {officer?.role || "Loan Officer"}
                </div>
              </div>

              {/* Department */}
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <Building2 size={14} color="var(--slate-500)" /> Department
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    className="form-input"
                    value={formData.department}
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  />
                ) : (
                  <div style={{ padding: "0.65rem 0.9rem", background: "var(--slate-50)", borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)", fontWeight: 600 }}>
                    {officer?.department || "Retail Lending & Commercial Underwriting"}
                  </div>
                )}
              </div>

              {/* Branch */}
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <Building2 size={14} color="var(--slate-500)" /> Branch Location
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    className="form-input"
                    value={formData.branch}
                    onChange={(e) => setFormData({ ...formData, branch: e.target.value })}
                  />
                ) : (
                  <div style={{ padding: "0.65rem 0.9rem", background: "var(--slate-50)", borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)", fontWeight: 600 }}>
                    {officer?.branch || "Metropolitan Commercial Lending Unit"}
                  </div>
                )}
              </div>

              {/* Official Email */}
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <Mail size={14} color="var(--slate-500)" /> Official Email {isEditing && "*"}
                </label>
                {isEditing ? (
                  <input
                    type="email"
                    className="form-input"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                ) : (
                  <div style={{ padding: "0.65rem 0.9rem", background: "var(--slate-50)", borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)", fontWeight: 600 }}>
                    {officer?.email || "officer@finexa.ai"}
                  </div>
                )}
              </div>

              {/* Phone Number */}
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <Phone size={14} color="var(--slate-500)" /> Contact Phone
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    className="form-input"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                ) : (
                  <div style={{ padding: "0.65rem 0.9rem", background: "var(--slate-50)", borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)", fontWeight: 600 }}>
                    {officer?.phone || "+91 98765 43210"}
                  </div>
                )}
              </div>
            </div>

            {/* Save / Cancel Action Bar */}
            {isEditing && (
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", marginTop: "1.5rem", paddingTop: "1rem", borderTop: "1px solid var(--border-subtle)" }}>
                <button
                  type="button"
                  onClick={handleEditToggle}
                  className="btn btn-secondary"
                  disabled={loading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={loading}
                >
                  {loading ? "Saving Changes..." : "Save Changes"}
                </button>
              </div>
            )}
          </form>
        </div>

        {/* Security & Quick Actions */}
        <div className="finexa-card">
          <h3 style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--slate-900)", marginBottom: "1rem", display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <KeyRound size={18} color="var(--primary-600)" />
            Security &amp; Credentials
          </h3>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1rem" }}>
            <div style={{ padding: "1.25rem", background: "var(--slate-50)", borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                  Account Password
                </span>
                <p style={{ fontSize: "0.85rem", color: "var(--slate-700)", margin: "0.25rem 0 1rem 0" }}>
                  Keep your financial officer credentials protected with regular updates.
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setPwError("");
                  setPwSuccess("");
                  setPwForm({ current_password: "", new_password: "", confirm_password: "" });
                  setShowPasswordModal(true);
                }}
                className="btn btn-secondary btn-sm"
                style={{ alignSelf: "flex-start" }}
              >
                <KeyRound size={14} /> Change Password
              </button>
            </div>

            <div style={{ padding: "1.25rem", background: "var(--slate-50)", borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)", display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
              <div>
                <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>
                  Two-Factor Authentication
                </span>
                <p style={{ fontSize: "0.85rem", color: "var(--slate-700)", margin: "0.25rem 0 1rem 0" }}>
                  Status: <strong style={{ color: "var(--slate-600)" }}>Enterprise SSO Managed</strong>
                </p>
              </div>
              <span className="badge badge-neutral" style={{ alignSelf: "flex-start" }}>
                Managed by Banking Domain
              </span>
            </div>
          </div>
        </div>

        {/* Quick Navigation to Platform Settings */}
        <div style={{
          padding: "1.25rem 1.5rem",
          background: "var(--primary-50)",
          border: "1px solid var(--primary-200)",
          borderRadius: "var(--radius-lg)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          flexWrap: "wrap",
          gap: "1rem"
        }}>
          <div>
            <h4 style={{ fontSize: "0.95rem", fontWeight: 800, color: "var(--primary-900)", margin: "0 0 0.2rem 0" }}>
              Looking for Application &amp; AI Engine Configuration?
            </h4>
            <p style={{ fontSize: "0.82rem", color: "var(--primary-800)", margin: 0 }}>
              Adjust display preferences, notification toggles, and view AI governance audit parameters in Settings.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate("settings")}
            className="btn btn-primary btn-sm"
          >
            Go to Settings <ArrowRight size={15} />
          </button>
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
