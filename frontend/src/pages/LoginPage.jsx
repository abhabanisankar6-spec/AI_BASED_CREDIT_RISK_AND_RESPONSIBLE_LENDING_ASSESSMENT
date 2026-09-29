import React, { useState } from "react";
import { Lock, User, ArrowRight, AlertCircle, Eye, EyeOff } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import FinexaLogo from "../components/FinexaLogo";

export default function LoginPage({ onNavigate }) {
  const [employeeId, setEmployeeId] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const { login, loading } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");
    const res = await login(employeeId.trim(), password);
    if (res.success) {
      onNavigate("workspace");
    } else {
      setErrorMessage(res.error || "Authentication failed.");
    }
  };

  return (
    <div style={{
      flex: 1,
      minHeight: "calc(100vh - 65px)",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "2.5rem 1.5rem",
      background: "linear-gradient(180deg, #f8fafc 0%, #f1f5f9 50%, #e2e8f0 100%)",
      position: "relative",
      overflow: "hidden"
    }}>
      {/* Subtle Geometric Background Grid Matrix */}
      <div style={{
        position: "absolute",
        inset: 0,
        backgroundImage: "radial-gradient(rgba(100, 116, 139, 0.16) 1.2px, transparent 1.2px)",
        backgroundSize: "24px 24px",
        pointerEvents: "none"
      }} />

      {/* Soft Ambient Light Diffuser */}
      <div style={{
        position: "absolute",
        top: "-100px",
        left: "50%",
        transform: "translateX(-50%)",
        width: 700,
        height: 350,
        borderRadius: "50%",
        background: "radial-gradient(ellipse at center, rgba(37, 99, 235, 0.08) 0%, rgba(248, 250, 252, 0) 70%)",
        filter: "blur(40px)",
        pointerEvents: "none"
      }} />

      {/* Main Login Card */}
      <div 
        className="animate-fade-in" 
        style={{ 
          maxWidth: 460, 
          width: "100%", 
          padding: "2.75rem 2.5rem",
          background: "#ffffff",
          borderRadius: 20,
          border: "1px solid var(--border-subtle)",
          boxShadow: "0 20px 45px -10px rgba(15, 23, 42, 0.08), 0 0 0 1px rgba(226, 232, 240, 0.8), 0 4px 12px rgba(37, 99, 235, 0.04)",
          position: "relative",
          zIndex: 10
        }}
      >
        {/* Header with Finexa Brand Emblem */}
        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <div style={{ display: "inline-flex", justifyContent: "center", marginBottom: "1rem" }}>
            <FinexaLogo size={52} />
          </div>
          <h2 style={{ fontSize: "1.55rem", fontWeight: 800, color: "var(--slate-900)", letterSpacing: "-0.02em" }}>
            Financial Officer Login
          </h2>
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: "0.3rem" }}>
            Access the Finexa AI credit assessment workstation.
          </p>
        </div>

        {/* Error alert */}
        {errorMessage && (
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.75rem 1rem",
            background: "var(--rose-50)",
            border: "1px solid var(--rose-200)",
            borderRadius: "var(--radius-md)",
            color: "var(--rose-700)",
            fontSize: "0.85rem",
            marginBottom: "1.25rem"
          }}>
            <AlertCircle size={16} />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Login Form */}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Employee ID</label>
            <div style={{ position: "relative" }}>
              <input
                type="text"
                className="form-input"
                value={employeeId}
                onChange={(e) => setEmployeeId(e.target.value)}
                placeholder="Enter your Employee ID"
                required
                autoComplete="username"
                style={{ paddingLeft: "2.5rem" }}
              />
              <User size={16} color="var(--slate-400)" style={{ position: "absolute", left: "0.85rem", top: "50%", transform: "translateY(-50%)" }} />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: "1.75rem" }}>
            <label className="form-label">Password</label>
            <div style={{ position: "relative" }}>
              <input
                type={showPassword ? "text" : "password"}
                className="form-input"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                required
                autoComplete="current-password"
                style={{ paddingLeft: "2.5rem", paddingRight: "2.5rem" }}
              />
              <Lock size={16} color="var(--slate-400)" style={{ position: "absolute", left: "0.85rem", top: "50%", transform: "translateY(-50%)" }} />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                style={{
                  position: "absolute",
                  right: "0.75rem",
                  top: "50%",
                  transform: "translateY(-50%)",
                  background: "transparent",
                  border: "none",
                  cursor: "pointer",
                  color: "var(--slate-400)",
                  padding: 0,
                  display: "flex",
                  alignItems: "center"
                }}
                title={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            disabled={loading}
            style={{ width: "100%", padding: "0.85rem", fontSize: "1rem", fontWeight: 700, borderRadius: 10 }}
          >
            {loading ? "Authenticating..." : "Sign In to Workspace"} <ArrowRight size={18} />
          </button>
        </form>
      </div>
    </div>
  );
}
