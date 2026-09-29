import React from "react";

export default function AnomalyGauge({ score = 0, status = "Standard Application Profile", size = 195 }) {
  // Consistency variance score: 0 to 100
  let strokeColor = "#10b981"; // Standard Profile
  let badgeClass = "badge-emerald";
  let desc = "Financial parameters align with standard retail banking benchmarks.";

  const numScore = Number(score || 0);

  if (numScore > 35 && numScore <= 65) {
    strokeColor = "#f59e0b"; // Moderate Variance
    badgeClass = "badge-amber";
    desc = "Moderate profile variance detected. Review loan terms and declared cash flow.";
  } else if (numScore > 65) {
    strokeColor = "#f43f5e"; // Elevated Variance
    badgeClass = "badge-rose";
    desc = "High application variance. Supplementary document verification recommended.";
  }

  const radius = 70;
  const strokeWidth = 14;
  const normalizedRadius = radius - strokeWidth / 2;
  const circumference = normalizedRadius * 2 * Math.PI;
  // Semi-circle meter (75% arc)
  const strokeDashoffset = circumference - (numScore / 100) * (circumference * 0.75);

  return (
    <div style={{
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "0.5rem"
    }}>
      <div style={{ position: "relative", width: size, height: size * 0.88, display: "flex", alignItems: "center", justifyContent: "center" }}>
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
          <span style={{ fontSize: "2.3rem", fontWeight: 800, color: "var(--slate-900)", lineHeight: 1 }}>
            {numScore}
          </span>
          <span style={{ fontSize: "0.85rem", color: "var(--text-muted)", fontWeight: 600 }}>
            /100
          </span>
          <div style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontWeight: 600, marginTop: "0.2rem" }}>
            Variance Index
          </div>
        </div>
      </div>

      <div style={{ marginTop: "0.6rem", textAlign: "center" }}>
        <div className={`badge ${badgeClass}`} style={{ fontSize: "0.78rem", padding: "0.3rem 0.85rem", letterSpacing: "0.04em" }}>
          {status}
        </div>
        <p style={{ fontSize: "0.8rem", color: "var(--text-secondary)", marginTop: "0.45rem", maxWidth: 260, lineHeight: 1.4 }}>
          {desc}
        </p>
      </div>

      {/* Threshold Legend */}
      <div style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        width: "100%",
        maxWidth: 260,
        marginTop: "0.85rem",
        paddingTop: "0.6rem",
        borderTop: "1px solid var(--border-subtle)",
        fontSize: "0.72rem",
        color: "var(--text-muted)"
      }}>
        <span style={{ color: "#059669", fontWeight: 600 }}>0–35 Standard</span>
        <span style={{ color: "#d97706", fontWeight: 600 }}>36–65 Moderate</span>
        <span style={{ color: "#e11d48", fontWeight: 600 }}>66–100 High Variance</span>
      </div>
    </div>
  );
}
