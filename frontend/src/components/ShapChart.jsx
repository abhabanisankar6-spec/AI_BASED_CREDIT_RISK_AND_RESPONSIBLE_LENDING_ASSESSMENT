import React from "react";
import { 
  ResponsiveContainer, 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  Tooltip, 
  Cell, 
  ReferenceLine 
} from "recharts";
import { TrendingUp, TrendingDown, HelpCircle } from "lucide-react";

export default function ShapChart({ shapData }) {
  if (!shapData) return <div>Loading explainability factors...</div>;

  const increasing = shapData.factors_increasing_risk || [];
  const reducing = shapData.factors_reducing_risk || [];
  const allFactors = shapData.all_contributions || [...increasing, ...reducing];

  // Format data for horizontal bar chart
  const chartData = allFactors.slice(0, 10).map((f) => ({
    name: f.display_name.length > 38 ? f.display_name.slice(0, 36) + "…" : f.display_name,
    fullName: f.display_name,
    shap_value: f.shap_value,
    impact: f.impact,
    feature_value: f.feature_value,
  })).reverse();

  const CustomTooltip = ({ active, payload }) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      const isPositive = data.shap_value > 0;

      return (
        <div style={{
          background: "#ffffff",
          padding: "0.75rem 1rem",
          border: "1px solid var(--slate-200)",
          borderRadius: "var(--radius-md)",
          boxShadow: "var(--shadow-md)",
          fontSize: "0.82rem"
        }}>
          <p style={{ fontWeight: 700, color: "var(--slate-900)", marginBottom: "0.25rem" }}>
            {data.fullName}
          </p>
          <p style={{ color: isPositive ? "#e11d48" : "#059669", fontWeight: 600 }}>
            Risk Impact: {data.shap_value > 0 ? `+${data.shap_value}` : data.shap_value}
          </p>
          <p style={{ color: "var(--text-muted)", fontSize: "0.75rem", marginTop: "0.2rem" }}>
            {isPositive ? "▲ Elevates borrower risk" : "▼ Strengthens creditworthiness"}
          </p>
        </div>
      );
    }
    return null;
  };

  const renderCustomTick = ({ x, y, payload }) => {
    const text = payload.value.length > 30 ? payload.value.slice(0, 28) + "…" : payload.value;
    return (
      <g transform={`translate(${x},${y})`}>
        <text
          x={-8}
          y={4}
          textAnchor="end"
          fill="#334155"
          fontSize={11.5}
          fontWeight={500}
        >
          {text}
        </text>
      </g>
    );
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
      {/* Main Bar Chart */}
      <div className="finexa-card">
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
          <div>
            <h3 style={{ fontSize: "1.05rem", fontWeight: 700 }}>
              Key Factors Influencing Credit Decision
            </h3>
            <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "0.2rem" }}>
              Red bars indicate risk drivers; Green bars represent mitigating credit strengths.
            </p>
          </div>
          <div style={{ display: "flex", gap: "1rem", fontSize: "0.8rem", fontWeight: 600 }}>
            <span style={{ display: "flex", alignItems: "center", gap: "0.35rem", color: "#e11d48" }}>
              <span style={{ width: 10, height: 10, background: "#f43f5e", borderRadius: 2 }} /> Risk Drivers (Concerns)
            </span>
            <span style={{ display: "flex", alignItems: "center", gap: "0.35rem", color: "#059669" }}>
              <span style={{ width: 10, height: 10, background: "#10b981", borderRadius: 2 }} /> Mitigating Strengths
            </span>
          </div>
        </div>

        {/* Full-width Deck Container with Centered Graph */}
        <div style={{ width: "100%", height: 320 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={chartData}
              layout="vertical"
              margin={{ top: 5, right: 180, left: 180, bottom: 5 }}
            >
              <XAxis 
                type="number" 
                domain={[-0.6, 0.6]}
                tickLine={false} 
                tick={{ fontSize: 11, fill: "#64748b" }} 
              />
              <YAxis 
                dataKey="fullName" 
                type="category" 
                tickLine={false} 
                axisLine={false} 
                tick={renderCustomTick}
                width={175}
                interval={0}
              />
              <Tooltip content={<CustomTooltip />} />
              <ReferenceLine x={0} stroke="#94a3b8" strokeDasharray="3 3" />
              <Bar dataKey="shap_value" radius={[3, 3, 3, 3]}>
                {chartData.map((entry, index) => (
                  <Cell 
                    key={`cell-${index}`} 
                    fill={entry.shap_value > 0 ? "#f43f5e" : "#10b981"} 
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Two-Column Factor Breakdown */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "1.25rem" }}>
        {/* Risk Increasing */}
        <div className="finexa-card" style={{ borderLeft: "4px solid #f43f5e" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
            <TrendingUp size={18} color="#e11d48" />
            <h4 style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--slate-900)" }}>
              Key Risk Drivers ({increasing.length})
            </h4>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
            {increasing.map((f, i) => (
              <div key={i} style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0.5rem 0.75rem",
                background: "var(--rose-50)",
                borderRadius: "var(--radius-sm)",
                fontSize: "0.82rem"
              }}>
                <span style={{ fontWeight: 600, color: "var(--slate-800)" }}>
                  {f.display_name}
                </span>
                <span style={{ fontWeight: 700, color: "var(--rose-700)", fontFamily: "var(--font-mono)", fontSize: "0.76rem" }}>
                  +{Number(f.shap_value).toFixed(2)} pts
                </span>
              </div>
            ))}
            {increasing.length === 0 && (
              <p style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>No major risk-increasing factors detected.</p>
            )}
          </div>
        </div>

        {/* Risk Reducing */}
        <div className="finexa-card" style={{ borderLeft: "4px solid #10b981" }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", marginBottom: "0.75rem" }}>
            <TrendingDown size={18} color="#059669" />
            <h4 style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--slate-900)" }}>
              Mitigating Strengths ({reducing.length})
            </h4>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
            {reducing.map((f, i) => (
              <div key={i} style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                padding: "0.5rem 0.75rem",
                background: "var(--emerald-50)",
                borderRadius: "var(--radius-sm)",
                fontSize: "0.82rem"
              }}>
                <span style={{ fontWeight: 600, color: "var(--slate-800)" }}>
                  {f.display_name}
                </span>
                <span style={{ fontWeight: 700, color: "var(--emerald-700)", fontFamily: "var(--font-mono)", fontSize: "0.76rem" }}>
                  {Number(f.shap_value).toFixed(2)} pts
                </span>
              </div>
            ))}
            {reducing.length === 0 && (
              <p style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>No major risk-reducing factors detected.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
