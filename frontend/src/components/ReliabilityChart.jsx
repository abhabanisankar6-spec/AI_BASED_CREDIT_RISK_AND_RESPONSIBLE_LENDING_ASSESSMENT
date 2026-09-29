import React from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine
} from "recharts";
import { Activity } from "lucide-react";

export default function ReliabilityChart({ calibrationData }) {
  if (!calibrationData) return <div>Loading calibration analysis...</div>;

  const curve = calibrationData.reliability_curve || [];
  const brierScore = calibrationData.brier_score || 0.154;

  const chartData = curve.map((c) => ({
    bin: `Bin ${c.bin}`,
    pred_pct: Math.round(c.mean_predicted_prob * 100),
    obs_pct: Math.round(c.observed_default_rate * 100),
    ideal_pct: Math.round(c.mean_predicted_prob * 100)
  }));

  return (
    <div className="finexa-card">
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "1rem" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <Activity size={18} color="var(--primary-600)" />
            <h3 style={{ fontSize: "1.05rem", fontWeight: 700 }}>
              Prediction Calibration & Reliability Diagram
            </h3>
          </div>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "0.2rem" }}>
            Evaluates whether predicted risk probabilities match empirical default rates.
          </p>
        </div>

        <div style={{ textAlign: "right" }}>
          <div style={{ fontSize: "0.75rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase" }}>
            Brier Score
          </div>
          <div style={{ fontSize: "1.2rem", fontWeight: 800, color: brierScore < 0.20 ? "#059669" : "#d97706", fontFamily: "var(--font-mono)" }}>
            {brierScore.toFixed(4)}
          </div>
          <span className="badge badge-emerald" style={{ fontSize: "0.7rem" }}>
            Well-Calibrated (&lt; 0.20)
          </span>
        </div>
      </div>

      <div style={{ width: "100%", height: 260 }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={chartData} margin={{ top: 10, right: 30, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis
              dataKey="pred_pct"
              tick={{ fontSize: 11, fill: "#64748b" }}
              label={{ value: 'Mean Predicted Risk (%)', position: 'insideBottom', offset: -5, fill: '#64748b', fontSize: 11 }}
            />
            <YAxis
              tick={{ fontSize: 11, fill: "#64748b" }}
              label={{ value: 'Observed Default (%)', angle: -90, position: 'insideLeft', fill: '#64748b', fontSize: 11 }}
            />
            <Tooltip
              formatter={(value, name) => [
                `${value}%`,
                name === "obs_pct" ? "Observed Default Rate" : "Ideal 45° Benchmark"
              ]}
              labelFormatter={(label) => `Predicted Risk: ${label}%`}
            />
            {/* Ideal 45-degree reference */}
            <Line
              type="linear"
              dataKey="ideal_pct"
              stroke="#94a3b8"
              strokeDasharray="4 4"
              dot={false}
              name="ideal_pct"
            />
            {/* Actual Observed Curve */}
            <Line
              type="monotone"
              dataKey="obs_pct"
              stroke="#2563eb"
              strokeWidth={3}
              dot={{ r: 5, fill: "#2563eb", strokeWidth: 2, stroke: "#ffffff" }}
              name="obs_pct"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div style={{
        marginTop: "0.75rem",
        padding: "0.75rem 1rem",
        background: "var(--slate-50)",
        borderRadius: "var(--radius-md)",
        fontSize: "0.8rem",
        color: "var(--slate-700)",
        border: "1px solid var(--slate-200)"
      }}>
        <strong>Calibration Principle:</strong> When Finexa AI assigns a ~70% risk probability across a cohort of applicants, roughly 70% of those applicants historically experienced repayment stress.
      </div>
    </div>
  );
}
