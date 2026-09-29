import React from "react";
import { CheckCircle2 } from "lucide-react";

/**
 * Universal Underwriting Insights Generator
 * Generates the unified 4-point structured underwriting insights from assessment parameters.
 */
export function generateUnderwritingInsights(data = {}) {
  const {
    risk_score = 10,
    risk_probability = 9.8,
    risk_category = "LOW RISK",
    requested_amount = 5000,
    recommended_amount = 5000,
    monthly_income = 75000,
    monthly_expenses = 12000,
    monthly_disposable_income = null,
    estimated_monthly_emi = null,
    projected_dti_ratio = null,
    savings_status = ">=1000",
    checking_status = ">=200",
    existing_debts = 0,
    loan_duration = 24,
    bullet_points = null
  } = data;

  // If valid structured bullet points with label + text already exist, return them
  if (Array.isArray(bullet_points) && bullet_points.length > 0 && bullet_points[0]?.label && bullet_points[0]?.text) {
    return bullet_points;
  }

  const rScore = Number(risk_score ?? 10);
  const rProb = Number(risk_probability ?? 9.8);
  const probFormatted = rProb <= 1.0 ? (rProb * 100).toFixed(1) : rProb.toFixed(1);
  const rTier = (risk_category || "LOW RISK").toUpperCase();
  const reqAmt = Number(requested_amount || 5000);
  const recAmt = Number(recommended_amount || reqAmt);
  const mIncome = Number(monthly_income || 0);
  const mExpenses = Number(monthly_expenses || 0);
  const duration = Number(loan_duration || 24);

  // Financial derivations
  const dispIncome = monthly_disposable_income !== null && monthly_disposable_income !== undefined
    ? Number(monthly_disposable_income)
    : Math.max(0, mIncome - mExpenses);

  const monthlyRate = (10.5 / 100.0) / 12.0;
  const emi = estimated_monthly_emi !== null && estimated_monthly_emi !== undefined
    ? Number(estimated_monthly_emi)
    : (duration > 0 && monthlyRate > 0 ? Math.round((recAmt * monthlyRate) / (1.0 - Math.pow(1.0 + monthlyRate, -duration))) : Math.round(recAmt * 0.046));

  const dti = projected_dti_ratio !== null && projected_dti_ratio !== undefined
    ? Number(projected_dti_ratio)
    : (mIncome > 0 ? Number((((existing_debts + emi) / mIncome) * 100).toFixed(1)) : 9.2);

  const isFullSizing = recAmt >= reqAmt;

  const points = [];

  // Point 1: Credit Risk Profile
  points.push({
    label: "Credit Risk Profile",
    type: rScore <= 35 ? "positive" : rScore <= 65 ? "neutral" : "caution",
    text: `${rTier} tier (${rScore}/100 Risk Score, ${probFormatted}% default probability).`
  });

  // Point 2: Repayment Capacity
  if (isFullSizing) {
    points.push({
      label: "Repayment Capacity",
      type: "positive",
      text: `Monthly disposable income (₹${dispIncome.toLocaleString()}) provides ample room for the estimated ₹${emi.toLocaleString()}/month EMI.`
    });
  } else {
    points.push({
      label: "Repayment Capacity",
      type: "caution",
      text: `Sized to maintain affordable monthly EMI (~₹${emi.toLocaleString()}/mo) relative to net cash flow.`
    });
  }

  // Point 3: Debt-to-Income (DTI)
  points.push({
    label: "Debt-to-Income (DTI)",
    type: dti <= 35 ? "positive" : "caution",
    text: `Total debt obligations consume ${dti}% of monthly income (standard bank ceiling is 45%).`
  });

  // Point 4: Liquidity Buffer
  const savStr = String(savings_status || "");
  const chkStr = String(checking_status || "");
  const isHealthySavings = savStr.includes(">=1000") || savStr.includes("500<=X<1000") || Number(savStr) >= 500;
  const isOverdrawn = chkStr.includes("<0");

  if (isHealthySavings) {
    points.push({
      label: "Liquidity Buffer",
      type: "positive",
      text: "Healthy savings account balance provides an emergency repayment reserve."
    });
  } else if (isOverdrawn) {
    points.push({
      label: "Liquidity Buffer",
      type: "caution",
      text: "Overdrawn checking history requires prudent loan exposure."
    });
  } else {
    points.push({
      label: "Liquidity Buffer",
      type: "positive",
      text: "Standard savings and checking reserves support ongoing loan obligations."
    });
  }

  return points;
}

/**
 * Reusable KeyUnderwritingInsights Component
 * Used identically in Fast-Track Demo flow and Assessment History review flow.
 */
export default function KeyUnderwritingInsights({ 
  insights, 
  aiRecommendation, 
  predictionData, 
  formData,
  style = {} 
}) {
  // Derive list of points
  let pointsList = [];
  if (Array.isArray(insights) && insights.length > 0) {
    pointsList = insights;
  } else {
    const combinedData = {
      risk_score: predictionData?.risk_score ?? aiRecommendation?.risk_score ?? 10,
      risk_probability: predictionData?.risk_probability ?? aiRecommendation?.risk_probability ?? 9.8,
      risk_category: predictionData?.risk_category ?? aiRecommendation?.risk_tier ?? "LOW RISK",
      requested_amount: aiRecommendation?.requested_amount ?? formData?.requested_amount ?? 5000,
      recommended_amount: aiRecommendation?.recommended_amount ?? formData?.requested_amount ?? 5000,
      monthly_income: aiRecommendation?.monthly_income ?? formData?.monthly_income ?? 75000,
      monthly_expenses: aiRecommendation?.monthly_expenses ?? formData?.monthly_expenses ?? 12000,
      monthly_disposable_income: aiRecommendation?.monthly_disposable_income,
      estimated_monthly_emi: aiRecommendation?.estimated_monthly_emi,
      projected_dti_ratio: aiRecommendation?.projected_dti_ratio,
      savings_status: formData?.savings_status ?? ">=1000",
      checking_status: formData?.checking_status ?? ">=200",
      existing_debts: formData?.existing_debts ?? 0,
      loan_duration: formData?.loan_duration ?? 24,
      bullet_points: aiRecommendation?.bullet_points
    };
    pointsList = generateUnderwritingInsights(combinedData);
  }

  return (
    <div 
      className="key-underwriting-insights" 
      style={{ 
        background: "rgba(255, 255, 255, 0.95)", 
        border: "1px solid #e2e8f0", 
        padding: "0.85rem 1rem", 
        borderRadius: "var(--radius-md)",
        ...style 
      }}
    >
      <div style={{ 
        fontSize: "0.75rem", 
        fontWeight: 700, 
        color: "var(--primary-900)", 
        textTransform: "uppercase", 
        letterSpacing: "0.04em", 
        display: "flex", 
        alignItems: "center", 
        gap: "0.35rem", 
        marginBottom: "0.6rem" 
      }}>
        <CheckCircle2 size={14} color="var(--emerald-600)" />
        <span>Key Underwriting Insights</span>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
        {pointsList.map((pt, idx) => (
          <div 
            key={idx} 
            style={{ 
              display: "flex", 
              alignItems: "flex-start", 
              gap: "0.55rem",
              padding: "0.5rem 0.65rem",
              background: "var(--slate-50)",
              borderRadius: 6,
              border: "1px solid #f1f5f9"
            }}
          >
            <span style={{ 
              color: pt.type === "positive" ? "var(--emerald-600)" : pt.type === "caution" ? "var(--amber-600)" : "var(--primary-600)", 
              fontWeight: 900, 
              fontSize: "1.1rem", 
              lineHeight: 1,
              marginTop: "-2px"
            }}>
              •
            </span>
            <div style={{ fontSize: "0.8rem", color: "var(--slate-700)", lineHeight: 1.45 }}>
              <strong style={{ color: "var(--slate-900)", fontWeight: 700 }}>{pt.label}: </strong>
              <span>{pt.text}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
