import React from "react";
import { ShieldAlert, CheckCircle, AlertCircle } from "lucide-react";

export default function StabilityTable({ stabilityData }) {
  if (!stabilityData) {
    return (
      <div className="finexa-card" style={{ padding: "2rem", textAlign: "center", color: "var(--text-muted)" }}>
        Loading feature stability metrics...
      </div>
    );
  }

  // Handle various formats: { features: [...] }, { feature_stability: [...] }, or raw array [...]
  let features = [];
  if (Array.isArray(stabilityData)) {
    features = stabilityData;
  } else if (Array.isArray(stabilityData.features)) {
    features = stabilityData.features;
  } else if (Array.isArray(stabilityData.feature_stability)) {
    features = stabilityData.feature_stability;
  }

  const stableCount = features.filter((f) => f.stability_status === "Stable").length;
  const modCount = features.filter((f) => f.stability_status === "Moderate").length;
  const varCount = features.filter((f) => f.stability_status === "Variable").length;

  return (
    <div className="finexa-card">
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: "1rem", flexWrap: "wrap", gap: "0.75rem" }}>
        <div>
          <h3 style={{ fontSize: "1.05rem", fontWeight: 700 }}>
            5-Fold Cross-Validation Feature Stability
          </h3>
          <p style={{ fontSize: "0.8rem", color: "var(--text-muted)", marginTop: "0.2rem" }}>
            Verifies that model feature importances remain stable across independent data splits.
          </p>
        </div>

        {/* Summary Badges */}
        <div style={{ display: "flex", gap: "0.5rem" }}>
          <span className="badge badge-emerald" style={{ fontSize: "0.75rem" }}>
            {stableCount} Stable
          </span>
          <span className="badge badge-amber" style={{ fontSize: "0.75rem" }}>
            {modCount} Moderate
          </span>
          <span className="badge badge-rose" style={{ fontSize: "0.75rem" }}>
            {varCount} Variable
          </span>
        </div>
      </div>

      <div className="finexa-table-container" style={{ maxHeight: 380, overflowY: "auto" }}>
        <table className="finexa-table">
          <thead>
            <tr>
              <th>Feature Name</th>
              <th>Mean Importance</th>
              <th>Std Deviation (σ)</th>
              <th>Coefficient of Variation (CV)</th>
              <th>Stability Status</th>
            </tr>
          </thead>
          <tbody>
            {features.map((f, i) => {
              let badgeClass = "badge-emerald";
              if (f.stability_status === "Moderate") badgeClass = "badge-amber";
              if (f.stability_status === "Variable") badgeClass = "badge-rose";

              return (
                <tr key={i}>
                  <td style={{ fontWeight: 600 }}>{f.feature_name || f.display_name || f.raw_feature}</td>
                  <td style={{ fontFamily: "var(--font-mono)", fontWeight: 600 }}>
                    {((f.mean_importance ?? 0) * 100).toFixed(2)}%
                  </td>
                  <td style={{ fontFamily: "var(--font-mono)", color: "var(--text-muted)" }}>
                    ±{((f.std_deviation ?? 0) * 100).toFixed(2)}%
                  </td>
                  <td style={{ fontFamily: "var(--font-mono)" }}>
                    {(f.coefficient_of_variation ?? 0).toFixed(3)}
                  </td>
                  <td>
                    <span className={`badge ${badgeClass}`}>
                      {f.stability_status || "Stable"}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", marginTop: "0.75rem" }}>
        Low coefficient of variation (CV &lt; 0.35) confirms that credit risk assessment criteria are consistent and reproducible across randomized client partitions.
      </p>
    </div>
  );
}
