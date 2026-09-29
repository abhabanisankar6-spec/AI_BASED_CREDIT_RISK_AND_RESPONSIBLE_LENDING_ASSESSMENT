import React, { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  User,
  Lock,
  ChevronDown,
  Settings,
  LayoutDashboard,
  FileSpreadsheet,
  LogOut,
  X
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import FinexaLogo from "./FinexaLogo";

export default function Navbar({ onNavigate, currentPage }) {
  const { officer, isAuthenticated, logout } = useAuth();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [showConfirmLogout, setShowConfirmLogout] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click or Escape key
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        setIsDropdownOpen(false);
        setShowConfirmLogout(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  // Prevent background scroll when confirmation modal is open
  useEffect(() => {
    if (showConfirmLogout) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow;
      };
    }
  }, [showConfirmLogout]);

  const handleNavSection = (sectionId) => {
    if (currentPage !== "landing") {
      onNavigate("landing");
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 100);
    } else {
      const el = document.getElementById(sectionId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  };

  return (
    <header className="no-print" style={{
      background: "#ffffff",
      borderBottom: "1px solid var(--border-subtle)",
      padding: "0.85rem 2rem",
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      position: "sticky",
      top: 0,
      zIndex: 40
    }}>
      {/* Brand & Logo */}
      <div
        onClick={() => handleNavSection("home")}
        style={{ display: "flex", alignItems: "center", gap: "0.75rem", cursor: "pointer" }}
      >
        <FinexaLogo size={38} />
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.45rem" }}>
            <span style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--slate-900)", letterSpacing: "-0.03em" }}>
              FINEXA
            </span>
            <span style={{
              fontSize: "0.72rem",
              fontWeight: 800,
              background: "linear-gradient(135deg, #1e3a8a 0%, #2563eb 60%, #38bdf8 100%)",
              color: "#ffffff",
              padding: "0.12rem 0.45rem",
              borderRadius: "6px",
              letterSpacing: "0.04em",
              boxShadow: "0 2px 6px rgba(37,99,235,0.25)"
            }}>
              AI
            </span>
          </div>
          <p style={{ fontSize: "0.70rem", color: "var(--text-muted)", fontWeight: 500, letterSpacing: "0.01em" }}>
            Credit Risk &amp; Responsible Lending Platform
          </p>
        </div>
      </div>

      {/* Navigation Links or Officer Profile */}
      <div style={{ display: "flex", alignItems: "center", gap: "1.25rem" }}>
        {!isAuthenticated ? (
          <nav style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <button
              onClick={() => handleNavSection("home")}
              className="nav-link"
            >
              Home
            </button>
            <button
              onClick={() => handleNavSection("about")}
              className="nav-link"
            >
              About
            </button>
            <button
              onClick={() => handleNavSection("capabilities")}
              className="nav-link"
            >
              Capabilities
            </button>
            <button
              onClick={() => handleNavSection("workflow")}
              className="nav-link"
            >
              How It Works
            </button>
            <button
              onClick={() => onNavigate("login")}
              className="btn btn-primary btn-sm"
              style={{ gap: "0.4rem", marginLeft: "0.5rem" }}
            >
              <Lock size={15} /> Financial Officer Login
            </button>
          </nav>
        ) : (
          <div ref={dropdownRef} style={{ position: "relative" }}>
            {/* Clickable Profile Pill */}
            <button
              type="button"
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "0.65rem",
                padding: "0.35rem 0.75rem 0.35rem 0.45rem",
                borderRadius: "var(--radius-lg)",
                border: isDropdownOpen ? "1px solid var(--primary-400)" : "1px solid var(--border-subtle)",
                background: isDropdownOpen ? "var(--primary-50)" : "#ffffff",
                boxShadow: isDropdownOpen ? "0 0 0 3px rgba(37, 99, 235, 0.12)" : "0 1px 3px rgba(15, 23, 42, 0.04)",
                cursor: "pointer",
                transition: "all 0.18s ease",
                textAlign: "left"
              }}
              onMouseEnter={(e) => {
                if (!isDropdownOpen) {
                  e.currentTarget.style.borderColor = "var(--border-medium)";
                  e.currentTarget.style.background = "var(--slate-50)";
                }
              }}
              onMouseLeave={(e) => {
                if (!isDropdownOpen) {
                  e.currentTarget.style.borderColor = "var(--border-subtle)";
                  e.currentTarget.style.background = "#ffffff";
                }
              }}
              title="Click to view Officer Profile & Menu"
            >
              {/* Avatar with Active indicator dot */}
              <div style={{ position: "relative" }}>
                <div style={{
                  width: 36,
                  height: 36,
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, var(--primary-100) 0%, var(--primary-200) 100%)",
                  color: "var(--primary-700)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: "0.85rem",
                  border: "1px solid var(--primary-200)"
                }}>
                  <User size={18} />
                </div>
                <span style={{
                  position: "absolute",
                  bottom: 0,
                  right: 0,
                  width: 9,
                  height: 9,
                  borderRadius: "50%",
                  backgroundColor: "var(--emerald-500)",
                  border: "2px solid #ffffff"
                }} />
              </div>

              {/* Name & Employee ID */}
              <div>
                <p style={{ fontSize: "0.85rem", fontWeight: 700, color: "var(--slate-900)", lineHeight: 1.2 }}>
                  {officer?.name || "Officer"}
                </p>
                <p style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
                  {officer?.employee_id || "EMP-2026"}
                </p>
              </div>

              {/* Chevron Arrow */}
              <ChevronDown
                size={16}
                color="var(--slate-500)"
                style={{
                  marginLeft: "0.25rem",
                  transition: "transform 0.2s ease",
                  transform: isDropdownOpen ? "rotate(180deg)" : "rotate(0deg)"
                }}
              />
            </button>

            {/* Profile Dropdown Menu */}
            {isDropdownOpen && (
              <div
                className="animate-fade-in"
                style={{
                  position: "absolute",
                  top: "calc(100% + 8px)",
                  right: 0,
                  width: 310,
                  background: "#ffffff",
                  borderRadius: "var(--radius-lg)",
                  border: "1px solid var(--border-subtle)",
                  boxShadow: "0 20px 40px -10px rgba(15, 23, 42, 0.18), 0 0 0 1px rgba(226, 232, 240, 0.8)",
                  padding: "0.6rem",
                  zIndex: 100
                }}
              >
                {/* Officer Summary Card */}
                <div style={{
                  padding: "1rem",
                  background: "linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--border-subtle)",
                  marginBottom: "0.5rem"
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                    <div style={{
                      width: 44,
                      height: 44,
                      borderRadius: "50%",
                      background: "linear-gradient(135deg, var(--primary-600) 0%, var(--primary-700) 100%)",
                      color: "#ffffff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontWeight: 800,
                      fontSize: "1.1rem",
                      boxShadow: "0 3px 8px rgba(37, 99, 235, 0.3)"
                    }}>
                      {officer?.name ? officer.name.charAt(0) : "A"}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <h4 style={{
                        fontSize: "0.95rem",
                        fontWeight: 800,
                        color: "var(--slate-900)",
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        margin: 0
                      }}>
                        {officer?.name || "Alexander Wright"}
                      </h4>
                      <p style={{
                        fontSize: "0.76rem",
                        color: "var(--primary-700)",
                        fontWeight: 600,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        margin: "0.15rem 0"
                      }}>
                        {officer?.role || "Loan Officer"}
                      </p>
                      <span className="mono-tag" style={{
                        fontSize: "0.7rem",
                        background: "var(--slate-200)",
                        color: "var(--slate-800)",
                        padding: "0.1rem 0.45rem",
                        borderRadius: 4,
                        fontWeight: 700
                      }}>
                        {officer?.employee_id || "EMP-2026"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Navigation Options */}
                <div style={{ display: "flex", flexDirection: "column", gap: "0.2rem" }}>
                  <button
                    type="button"
                    onClick={() => {
                      setIsDropdownOpen(false);
                      onNavigate("profile");
                    }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.7rem",
                      padding: "0.65rem 0.85rem",
                      borderRadius: "var(--radius-md)",
                      border: "none",
                      background: "transparent",
                      color: "var(--slate-700)",
                      fontSize: "0.88rem",
                      fontWeight: 600,
                      cursor: "pointer",
                      textAlign: "left",
                      transition: "all 0.15s ease"
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "var(--slate-100)";
                      e.currentTarget.style.color = "var(--slate-900)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "transparent";
                      e.currentTarget.style.color = "var(--slate-700)";
                    }}
                  >
                    <User size={16} color="var(--primary-600)" />
                    <span>My Profile</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setIsDropdownOpen(false);
                      onNavigate("settings");
                    }}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "0.7rem",
                      padding: "0.65rem 0.85rem",
                      borderRadius: "var(--radius-md)",
                      border: "none",
                      background: "transparent",
                      color: "var(--slate-700)",
                      fontSize: "0.88rem",
                      fontWeight: 600,
                      cursor: "pointer",
                      textAlign: "left",
                      transition: "all 0.15s ease"
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = "var(--slate-100)";
                      e.currentTarget.style.color = "var(--slate-900)";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = "transparent";
                      e.currentTarget.style.color = "var(--slate-700)";
                    }}
                  >
                    <Settings size={16} color="var(--slate-600)" />
                    <span>Settings</span>
                  </button>
                </div>

                <div style={{ height: 1, background: "var(--slate-100)", margin: "0.4rem 0" }} />

                {/* Sign Out Button */}
                <button
                  type="button"
                  onClick={() => {
                    setIsDropdownOpen(false);
                    setShowConfirmLogout(true);
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.7rem",
                    width: "100%",
                    padding: "0.65rem 0.85rem",
                    borderRadius: "var(--radius-md)",
                    border: "none",
                    background: "transparent",
                    color: "var(--rose-600)",
                    fontSize: "0.88rem",
                    fontWeight: 600,
                    cursor: "pointer",
                    textAlign: "left",
                    transition: "all 0.15s ease"
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = "var(--rose-50)"}
                  onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                >
                  <LogOut size={16} color="var(--rose-600)" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}

            {/* Sign Out Confirmation Modal */}
            {showConfirmLogout && createPortal(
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
                  if (e.target === e.currentTarget) setShowConfirmLogout(false);
                }}
              >
                <div
                  className="animate-fade-in"
                  style={{
                    background: "#ffffff",
                    borderRadius: "var(--radius-xl)",
                    padding: "2rem",
                    maxWidth: 420,
                    width: "100%",
                    boxShadow: "0 25px 50px -12px rgba(15, 23, 42, 0.25)",
                    border: "1px solid var(--border-subtle)",
                    position: "relative",
                    color: "var(--text-primary)"
                  }}
                >
                  {/* Close Button */}
                  <button
                    type="button"
                    onClick={() => setShowConfirmLogout(false)}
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

                  {/* Icon & Message */}
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
                    <div style={{
                      width: 52,
                      height: 52,
                      borderRadius: "50%",
                      background: "var(--rose-50)",
                      border: "1px solid var(--rose-200)",
                      color: "var(--rose-600)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: "1.25rem"
                    }}>
                      <LogOut size={24} />
                    </div>

                    <h3 style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--slate-900)", marginBottom: "0.5rem" }}>
                      Sign out of FINEXA AI?
                    </h3>
                    <p style={{ fontSize: "0.9rem", color: "var(--slate-600)", lineHeight: 1.5, marginBottom: "1.75rem" }}>
                      Are you sure you want to end your current session?
                    </p>

                    {/* Action Buttons */}
                    <div style={{ display: "flex", gap: "0.75rem", width: "100%" }}>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        style={{ flex: 1, padding: "0.75rem" }}
                        onClick={() => setShowConfirmLogout(false)}
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger"
                        style={{ flex: 1, padding: "0.75rem" }}
                        onClick={() => {
                          setShowConfirmLogout(false);
                          logout();
                          onNavigate("landing");
                        }}
                      >
                        <LogOut size={16} /> Sign Out
                      </button>
                    </div>
                  </div>
                </div>
              </div>,
              document.body
            )}
          </div>
        )}
      </div>
    </header>
  );
}
