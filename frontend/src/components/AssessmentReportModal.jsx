import React, { useEffect } from "react";
import { createPortal } from "react-dom";
import { X, Printer, CheckCircle2, Sparkles } from "lucide-react";
import FinexaLogo from "./FinexaLogo";

export default function AssessmentReportModal({ reportData, onClose }) {
  useEffect(() => {
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, []);

  if (!reportData) return null;

  const {
    report_metadata,
    officer,
    application,
    applicant,
    financial_profile,
    verification_summary,
    ai_risk_assessment,
    responsible_ai_governance,
    officer_final_decision,
    legal_disclaimer
  } = reportData;

  const handlePrint = () => {
    window.print();
  };

  const isApproved = 
    officer_final_decision.decision === "Approve" || officer_final_decision.decision === "Approved";
  const isRejected = 
    officer_final_decision.decision === "Reject" || officer_final_decision.decision === "Rejected";

  const decisionBadgeClass = 
    isApproved 
      ? "badge-emerald" 
      : isRejected
        ? "badge-rose" 
        : "badge-amber";

  const modalJSX = (
    <div
      className="modal-overlay animate-fade-in"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: "100vw",
        height: "100vh",
        backgroundColor: "rgba(15, 23, 42, 0.72)",
        backdropFilter: "blur(6px)",
        WebkitBackdropFilter: "blur(6px)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        zIndex: 999999,
        padding: "1.5rem",
        boxSizing: "border-box"
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="modal-content animate-slide-up"
        style={{
          background: "#ffffff",
          borderRadius: 16,
          maxWidth: 960,
          width: "100%",
          maxHeight: "92vh",
          overflowY: "auto",
          padding: "2rem 2.25rem",
          boxShadow: "0 25px 60px -15px rgba(0, 0, 0, 0.45), 0 0 0 1px rgba(255, 255, 255, 0.1)",
          position: "relative",
          margin: "auto"
        }}
      >
        
        {/* Success Confirmation Toast Banner */}
        <div className="no-print" style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0.85rem 1.25rem",
          background: "var(--emerald-50)",
          border: "1px solid var(--emerald-200)",
          borderRadius: "var(--radius-md)",
          color: "var(--emerald-800)",
          marginBottom: "1.5rem"
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <CheckCircle2 size={20} color="var(--emerald-600)" />
            <span style={{ fontWeight: 700, fontSize: "0.95rem" }}>
              Assessment Saved &amp; Legal Underwriting Dossier Generated Successfully!
            </span>
          </div>
          <span style={{ fontSize: "0.78rem", color: "var(--emerald-700)", fontWeight: 600, background: "#ffffff", padding: "0.2rem 0.55rem", borderRadius: "999px", border: "1px solid var(--emerald-200)" }}>
            Audit Ready • Decision Recorded
          </span>
        </div>

        {/* Modal Controls */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", borderBottom: "1px solid var(--border-subtle)", paddingBottom: "1rem" }} className="no-print">
          <span className="badge badge-primary">Official Legal Assessment Dossier</span>

          <div style={{ display: "flex", gap: "0.6rem" }}>
            <button onClick={handlePrint} className="btn btn-primary btn-sm" style={{ gap: "0.45rem", fontWeight: 700 }}>
              <Printer size={15} /> Print / Save as PDF
            </button>
            <button onClick={onClose} className="btn btn-secondary btn-sm" style={{ padding: "0.4rem 0.65rem" }} title="Close Dossier">
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Printable Report Dossier Container */}
        <div id="printable-dossier" className="printable-dossier">
          {/* Printable Report Header */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem", borderBottom: "1px solid var(--border-subtle)", paddingBottom: "0.75rem" }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <FinexaLogo size={28} />
                <h2 style={{ fontSize: "1.2rem", fontWeight: 800, margin: 0 }}>
                  FINEXA <span style={{ color: "var(--primary-600)" }}>AI</span>
                </h2>
              </div>
              <p style={{ fontSize: "0.75rem", color: "var(--text-muted)", margin: "0.15rem 0 0 0" }}>
                Institutional Credit Risk &amp; Responsible Lending Assessment Dossier
              </p>
            </div>

            <div style={{ textAlign: "right", fontSize: "0.75rem", color: "var(--slate-600)", lineHeight: 1.3 }}>
              <p style={{ margin: 0 }}><strong>Dossier ID:</strong> <span style={{ fontFamily: "var(--font-mono)" }}>{report_metadata.dossier_id}</span></p>
              <p style={{ margin: 0 }}><strong>Generated:</strong> {report_metadata.generated_at}</p>
              <p style={{ margin: 0 }}><strong>Officer:</strong> {officer.name} ({officer.employee_id})</p>
            </div>
          </div>

          {/* Section 1: Applicant, Banking & Loan Specs */}
          <div className="dossier-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "0.75rem" }}>
            <div className="dossier-card" style={{ background: "var(--slate-50)", padding: "0.85rem 1rem", borderRadius: "var(--radius-md)", border: "1px solid var(--slate-200)" }}>
              <h4 style={{ fontSize: "0.82rem", fontWeight: 700, marginBottom: "0.4rem", color: "var(--slate-900)" }}>
                Applicant Demographics &amp; Banking
              </h4>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem", fontSize: "0.78rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--text-muted)" }}>Full Name:</span>
                  <strong>{applicant.full_name}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--text-muted)" }}>Account / IFSC:</span>
                  <span style={{ fontFamily: "var(--font-mono)" }}>{application.account_number} • {application.ifsc_code}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--text-muted)" }}>Age &amp; Demographics:</span>
                  <span>{applicant.age} yrs • {applicant.gender || "Male"} ({applicant.marital_status || "Single"})</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--text-muted)" }}>Occupation / Housing:</span>
                  <span>{applicant.occupation} • {applicant.housing}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--text-muted)" }}>Contact:</span>
                  <span>{applicant.phone}</span>
                </div>
              </div>
            </div>

            <div className="dossier-card" style={{ background: "var(--slate-50)", padding: "0.85rem 1rem", borderRadius: "var(--radius-md)", border: "1px solid var(--slate-200)" }}>
              <h4 style={{ fontSize: "0.82rem", fontWeight: 700, marginBottom: "0.4rem", color: "var(--slate-900)" }}>
                Financial Profile &amp; Requested Terms
              </h4>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem", fontSize: "0.78rem" }}>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--text-muted)" }}>Requested Loan Amount:</span>
                  <strong style={{ color: "var(--primary-700)" }}>₹{(financial_profile?.requested_amount ?? 0).toLocaleString()}</strong>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--text-muted)" }}>Tenure &amp; Purpose:</span>
                  <span>{financial_profile?.loan_duration || 0} Months • {financial_profile?.purpose || "N/A"}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--text-muted)" }}>Declared Monthly Income:</span>
                  <span>₹{(financial_profile?.monthly_income ?? 0).toLocaleString()}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--text-muted)" }}>Existing Debt / Expenses:</span>
                  <span>₹{(financial_profile?.existing_debts ?? 0).toLocaleString()} / ₹{(financial_profile?.monthly_expenses ?? 0).toLocaleString()}</span>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between" }}>
                  <span style={{ color: "var(--text-muted)" }}>Checking / Savings Status:</span>
                  <span>{financial_profile?.checking_status} • {financial_profile?.savings_status}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: AI Risk Assessment & Recommended Loan Amount */}
          <div className="dossier-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", marginBottom: "0.75rem" }}>
            {/* AI Model Output */}
            <div className="dossier-card" style={{ border: "1px solid var(--border-subtle)", borderRadius: "var(--radius-md)", padding: "0.85rem 1rem", background: "var(--primary-50)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.3rem" }}>
                <h4 style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--primary-900)", margin: 0 }}>
                  XGBoost AI Risk Assessment
                </h4>
                <span className="badge badge-primary" style={{ fontSize: "0.72rem", padding: "0.15rem 0.45rem" }}>
                  Score: {ai_risk_assessment.risk_score}/100
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem", fontSize: "0.78rem", color: "var(--primary-900)" }}>
                <div><strong>Category:</strong> {ai_risk_assessment.risk_category}</div>
                <div><strong>Probability:</strong> {ai_risk_assessment.risk_probability}%</div>
              </div>
              <div style={{ fontSize: "0.72rem", color: "var(--primary-800)", marginTop: "0.25rem" }}>
                <strong>Anomaly Screen:</strong> {ai_risk_assessment.anomaly_detection.status} ({ai_risk_assessment.anomaly_detection.anomaly_index}/100)
              </div>
              {verification_summary && verification_summary.status && verification_summary.status !== "Pending Verification" && (
                <div style={{ fontSize: "0.72rem", color: "var(--primary-800)", marginTop: "0.15rem" }}>
                  <strong>Doc Verification:</strong> {verification_summary.status} ({verification_summary.discrepancy_score ?? 0}% variance)
                </div>
              )}
            </div>

            {/* AI Recommended Loan Amount Card */}
            <div className="dossier-card" style={{ border: "1.5px solid var(--primary-300)", borderRadius: "var(--radius-md)", padding: "0.85rem 1rem", background: "linear-gradient(135deg, rgba(37,99,235,0.08) 0%, rgba(255,255,255,0.9) 100%)" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.3rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                  <Sparkles size={14} color="var(--primary-700)" />
                  <h4 style={{ fontSize: "0.82rem", fontWeight: 800, color: "var(--primary-900)", margin: 0 }}>
                    AI Recommended Loan Amount
                  </h4>
                </div>
                <span style={{ fontSize: "0.68rem", fontWeight: 700, color: "var(--primary-800)", background: "#ffffff", padding: "0.15rem 0.45rem", borderRadius: 4, border: "1px solid var(--primary-200)" }}>
                  Advisory Support
                </span>
              </div>
              <div style={{ display: "flex", alignItems: "baseline", gap: "0.75rem", margin: "0.3rem 0" }}>
                <span style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--primary-700)", fontFamily: "var(--font-mono)" }}>
                  ₹{(ai_risk_assessment.ai_recommended_amount ?? financial_profile?.requested_amount ?? 0).toLocaleString()}
                </span>
                <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                  (Requested: ₹{(financial_profile?.requested_amount ?? 0).toLocaleString()})
                </span>
              </div>
              <p style={{ fontSize: "0.72rem", color: "var(--slate-700)", margin: "0.2rem 0 0 0", lineHeight: 1.35 }}>
                {ai_risk_assessment.ai_recommendation_rationale}
              </p>
            </div>
          </div>

          {/* Section 3: SHAP Explanations */}
          <div className="dossier-card" style={{ marginBottom: "0.75rem", background: "var(--slate-50)", padding: "0.85rem 1rem", borderRadius: "var(--radius-md)", border: "1px solid var(--slate-200)" }}>
            <h4 style={{ fontSize: "0.82rem", fontWeight: 700, marginBottom: "0.3rem", margin: 0 }}>
              SHAP Explainability Insights
            </h4>
            <p style={{ fontSize: "0.76rem", color: "var(--slate-700)", margin: "0.25rem 0 0.4rem 0" }}>
              {ai_risk_assessment.shap_narrative}
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0.75rem", fontSize: "0.74rem" }}>
              <div>
                <strong style={{ color: "#e11d48" }}>Key Risk Escalators:</strong>
                <ul style={{ paddingLeft: "1.1rem", margin: "0.15rem 0 0 0", color: "var(--slate-700)" }}>
                  {(ai_risk_assessment.top_risk_increasing_factors || []).map((f, i) => (
                    <li key={i}>{f.display_name} (+{f.shap_value})</li>
                  ))}
                </ul>
              </div>
              <div>
                <strong style={{ color: "#059669" }}>Key Risk Mitigators:</strong>
                <ul style={{ paddingLeft: "1.1rem", margin: "0.15rem 0 0 0", color: "var(--slate-700)" }}>
                  {(ai_risk_assessment.top_risk_reducing_factors || []).map((f, i) => (
                    <li key={i}>{f.display_name} ({f.shap_value})</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Section 4: Human Officer Final Determination */}
          <div className="dossier-decision" style={{ border: "2px solid var(--slate-900)", borderRadius: "var(--radius-md)", padding: "0.9rem 1.1rem", marginBottom: "0.75rem", background: "#ffffff" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
              <div>
                <h4 style={{ fontSize: "0.92rem", fontWeight: 800, textTransform: "uppercase", margin: 0, color: "var(--slate-900)" }}>
                  Loan Officer Final Determination (Legal Lending Authority)
                </h4>
                <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                  Final institutional decision rendered by authorized loan officer.
                </span>
              </div>
              <span className={`badge ${decisionBadgeClass}`} style={{ fontSize: "0.85rem", padding: "0.3rem 0.85rem", fontWeight: 800 }}>
                {officer_final_decision.decision}
              </span>
            </div>

            {/* Approved Terms Grid - Only visible for Approved decisions */}
            {isApproved && (
              <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr 1fr", gap: "0.75rem", padding: "0.6rem 0.8rem", background: "var(--slate-50)", borderRadius: 6, border: "1px solid var(--slate-200)", marginBottom: "0.5rem", fontSize: "0.78rem" }}>
                <div>
                  <span style={{ color: "var(--text-muted)", fontSize: "0.7rem", display: "block" }}>Officer Approved Amount</span>
                  <strong style={{ fontSize: "1.05rem", color: "var(--emerald-700)", fontFamily: "var(--font-mono)" }}>
                    ₹{(officer_final_decision.officer_approved_amount ?? financial_profile?.requested_amount ?? 0).toLocaleString()}
                  </strong>
                </div>
                <div>
                  <span style={{ color: "var(--text-muted)", fontSize: "0.7rem", display: "block" }}>Approved Interest Rate</span>
                  <strong>{officer_final_decision.interest_rate_offered}</strong>
                </div>
                <div>
                  <span style={{ color: "var(--text-muted)", fontSize: "0.7rem", display: "block" }}>Collateral Requirement</span>
                  <span>{officer_final_decision.collateral_requirement}</span>
                </div>
              </div>
            )}

            <div style={{ fontSize: "0.78rem", color: "var(--slate-800)", marginBottom: "0.35rem" }}>
              <strong>Officer Underwriting Remarks &amp; Justification:</strong>
              <p style={{ margin: "0.2rem 0 0 0", padding: "0.5rem 0.65rem", background: "var(--slate-50)", borderRadius: 4, border: "1px solid var(--slate-200)", fontSize: "0.75rem", lineHeight: 1.4 }}>
                {officer_final_decision.officer_remarks || officer_final_decision.officer_notes || "No additional remarks recorded."}
              </p>
            </div>

            <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.72rem", color: "var(--slate-500)", borderTop: "1px solid var(--slate-200)", paddingTop: "0.35rem" }}>
              <div>Officer: {officer.name} ({officer.employee_id}) • {officer.branch}</div>
              <div>Sanction Timestamp: {officer_final_decision.finalized_at}</div>
            </div>
          </div>

          {/* Disclaimer */}
          <p style={{ fontSize: "0.68rem", color: "var(--text-muted)", textAlign: "center", lineHeight: 1.3, margin: "0.4rem 0 0 0" }}>
            {legal_disclaimer}
          </p>
        </div>

        {/* Modal Bottom Actions */}
        <div className="no-print" style={{ display: "flex", justifyContent: "flex-end", gap: "0.75rem", borderTop: "1px solid var(--border-subtle)", paddingTop: "1.25rem" }}>
          <button onClick={onClose} className="btn btn-secondary">
            Close &amp; Return to Workspace
          </button>
          <button onClick={handlePrint} className="btn btn-primary" style={{ gap: "0.5rem", fontWeight: 700 }}>
            <Printer size={16} /> Print / Save as PDF
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalJSX, document.body);
}
