import React from "react";
import { 
  LayoutDashboard, 
  FileSpreadsheet, 
  BarChart3, 
  Settings, 
  ChevronRight
} from "lucide-react";

export default function Sidebar({ activeTab, onTabChange }) {
  const navItems = [
    { id: "workspace", label: "Workspace", icon: LayoutDashboard },
    { id: "assessments", label: "Assessments", icon: FileSpreadsheet },
    { id: "model-insights", label: "Model Insights", icon: BarChart3 },
    { id: "settings", label: "Settings", icon: Settings },
  ];

  return (
    <aside className="app-sidebar no-print" style={{
      width: 260,
      background: "var(--bg-sidebar)",
      color: "#ffffff",
      display: "flex",
      flexDirection: "column",
      borderRight: "1px solid rgba(255,255,255,0.08)",
      flexShrink: 0,
      position: "fixed",
      top: 0,
      left: 0,
      height: "100vh",
      overflowY: "auto",
      zIndex: 50
    }}>
      {/* Platform Title */}
      <div style={{ padding: "1.5rem 1.25rem 1rem", borderBottom: "1px solid rgba(255,255,255,0.08)", flexShrink: 0 }}>
        <p style={{ fontSize: "0.7rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--slate-400)", fontWeight: 700, marginBottom: "0.25rem" }}>
          Lending Officer Portal
        </p>
        <h2 style={{ color: "#ffffff", fontSize: "1.15rem", fontWeight: 800, letterSpacing: "-0.02em" }}>
          FINEXA <span style={{ color: "var(--primary-500)" }}>AI</span>
        </h2>
      </div>

      {/* Nav List */}
      <nav style={{ padding: "1.25rem 0.75rem", display: "flex", flexDirection: "column", gap: "0.35rem", flex: 1, overflowY: "auto" }}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onTabChange(item.id)}
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0.75rem 1rem",
                borderRadius: "var(--radius-md)",
                border: "none",
                background: isActive 
                  ? "rgba(255,255,255,0.12)" 
                  : "transparent",
                color: isActive 
                  ? "#ffffff" 
                  : "var(--slate-300)",
                fontWeight: isActive ? 700 : 500,
                fontSize: "0.9rem",
                cursor: "pointer",
                transition: "all 0.15s ease",
                textAlign: "left"
              }}
              onMouseEnter={(e) => {
                if (!isActive) e.currentTarget.style.background = "rgba(255,255,255,0.06)";
              }}
              onMouseLeave={(e) => {
                if (!isActive) e.currentTarget.style.background = "transparent";
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem" }}>
                <Icon size={18} strokeWidth={isActive ? 2.2 : 1.8} />
                <span>{item.label}</span>
              </div>
              {isActive && <ChevronRight size={15} style={{ opacity: 0.8 }} />}
            </button>
          );
        })}
      </nav>
    </aside>
  );
}
