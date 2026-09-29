import React from "react";

export default function ScoreGauge({ score = 0, probability = 0, category = "LOW RISK", size = 200 }) {
  // Score is 0 to 100 (Default Probability %)
  // Colors based on risk level
  let strokeColor = "#10b981"; // Low Risk
  let badgeClass = "badge-low-risk";
  let desc = "Favorable credit profile with low historical default likelihood.";

  if (score > 35 && score <= 65) {
    strokeColor = "#f59e0b"; // Moderate Risk
    badgeClass = "badge-moderate-risk";
    desc = "Moderate default indicators. Supplementary review or structured terms advised.";
  } else if (score > 65) {
    strokeColor = "#f43f5e"; // High Risk
    badgeClass = "badge-high-risk";
    desc = "Elevated risk profile. Mitigating collateral or joint-guarantor recommended.";
  }

  const radius = 70;
  const strokeWidth = 14;
  const normalizedRadius = radius - strokeWidth / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  // Semi-circle meter
  const strokeDashoffset = circumference - (score / 100) * (circumference * 0.75);

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "1rem"
    }}>
      <div style={{ position: "relative", width: size, height: size * 0.92, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <svg height={size} width={size} viewBox="0 0 160 160" style={{ transform: "rotate(-135deg)" }}>
          {/* Background track */}
          <circle
            stroke="#e2e8f0"
            fill="transparent"
            strokeWidth={strokeWidth}
            strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
            strokeLinecap="round"
            r={normalizedRadius}
            cx="80"
            cy="80"
          />
          {/* Active progress */}
          <circle
            stroke={strokeColor}
            fill="transparent"
            strokeWidth={strokeWidth}
            strokeDasharray={`${circumference * 0.75} ${circumference * 0.25}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            r={normalizedRadius}
            cx="80"
            cy="80"
            style={{ transition: "stroke-dashoffset 0.8s ease-in-out" }}
          />
        </svg>

        {/* Center content */}
        <div style={{
          position: "absolute",
          top: "47%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          textAlign: "center"
        }}>
          <span style={{ fontSize: "2.4rem", fontWeight: 800, color: "var(--slate-900)", lineHeight: 1 }}>
            {score}
          </span>
          <span style={{ fontSize: "0.9rem", color: "var(--text-muted)", fontWeight: 600 }}>
            /100
          </span>
          <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 600, marginTop: "0.25rem" }}>
            Risk Index
          </div>
        </div>
      </div>

      <div style={{ marginTop: "0.85rem", textAlign: "center" }}>
        <div className={`badge ${badgeClass}`} style={{ fontSize: "0.85rem", padding: "0.4rem 1rem", letterSpacing: "0.05em" }}>
          {category}
        </div>
        <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", marginTop: "0.6rem", maxWidth: 280, lineHeight: 1.45 }}>
          {desc}
        </p>
      </div>

      {/* Threshold Legend */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
        maxWidth: 280,
        marginTop: "1rem",
        paddingTop: "0.75rem",
        borderTop: "1px solid var(--border-subtle)",
        fontSize: "0.75rem",
        color: "var(--text-muted)"
      }}>
        <span style={{ color: "#059669", fontWeight: 600 }}>0-35 Low</span>
        <span style={{ color: "#d97706", fontWeight: 600 }}>36-65 Moderate</span>
        <span style={{ color: "#e11d48", fontWeight: 600 }}>66-100 High</span>
      </div>
    </div>
  );
}
