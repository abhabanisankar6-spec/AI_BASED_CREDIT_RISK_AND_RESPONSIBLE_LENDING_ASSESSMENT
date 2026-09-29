import React, { useState, useEffect } from "react";
import { 
  PlusCircle, 
  FileText, 
  Search, 
  ArrowRight, 
  Sparkles, 
  UserCheck, 
  AlertTriangle, 
  HelpCircle,
  Eye
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";

export default function WorkspacePage({ onStartAssessment, onSelectDemoProfile, onViewApplication, onNavigate }) {
  const { officer } = useAuth();
  const [demoProfiles, setDemoProfiles] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [profiles, apps] = await Promise.all([
          api.getDemoProfiles().catch(() => []),
          api.listApplications().catch(() => [])
        ]);
        setDemoProfiles(profiles);
        setRecentApplications(apps.slice(0, 5));
      } catch (err) {
        console.error("Error loading workspace data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div className="page-body animate-fade-in" style={{ maxWidth: "100%", width: "100%" }}>
      {/* Officer Welcome Header */}
      <div style={{ marginBottom: "2rem" }}>
        <span style={{ fontSize: "0.8rem", color: "var(--primary-600)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em" }}>
          Lending Officer Workspace
        </span>
        <h1 style={{ fontSize: "2rem", fontWeight: 800, color: "var(--slate-900)", marginTop: "0.25rem" }}>
          Welcome, {officer?.name || "Officer"}
        </h1>
      </div>

      {/* Primary Action Hero Card */}
      <div style={{
        background: "linear-gradient(135deg, #0f172a 0%, #1e3a8a 100%)",
        color: "#ffffff",
        borderRadius: "var(--radius-xl)",
        padding: "2.25rem 2.5rem",
        marginBottom: "2.25rem",
        boxShadow: "0 10px 25px -5px rgba(15, 23, 42, 0.25)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        flexWrap: "wrap",
        gap: "1.75rem"
      }}>
        <div style={{ maxWidth: 640 }}>
          <div style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.4rem",
            padding: "0.3rem 0.75rem",
            background: "rgba(255,255,255,0.12)",
            borderRadius: 9999,
            fontSize: "0.75rem",
            fontWeight: 700,
            color: "var(--primary-200)",
            marginBottom: "0.85rem"
          }}>
            <Sparkles size={14} /> Intake &amp; Risk Assessment
          </div>
          <h2 style={{ fontSize: "1.85rem", fontWeight: 800, color: "#ffffff", letterSpacing: "-0.02em" }}>
            Start New Credit Assessment
          </h2>
          <p style={{ fontSize: "0.95rem", color: "var(--slate-200)", marginTop: "0.4rem", lineHeight: 1.6 }}>
            Sit with the borrower, enter financial and credit parameters, and generate explainable AI risk assessments.
          </p>
        </div>

        <button
          onClick={() => onStartAssessment()}
          className="btn btn-primary btn-lg"
          style={{
            background: "#ffffff",
            color: "var(--primary-700)",
            boxShadow: "0 4px 15px rgba(0,0,0,0.2)",
            fontWeight: 800,
            padding: "0.9rem 1.85rem",
            fontSize: "1.02rem",
            gap: "0.55rem",
            whiteSpace: "nowrap"
          }}
        >
          <PlusCircle size={20} color="var(--primary-600)" />
          Start New Assessment
        </button>
      </div>

      {/* Quick Launch Demo Profiles (Hackathon Showcase) */}
      <div style={{ marginBottom: "2.25rem" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
          <div>
            <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--slate-900)" }}>
              Fast-Track Demo Profiles
            </h3>
            <p style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
              Select a pre-configured applicant archetype to demonstrate AI prediction, explainability, and anomaly workflows.
            </p>
          </div>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1.25rem" }}>
          {demoProfiles.map((demo) => {
            let badgeClass = "badge-emerald";
            if (demo.profile_id === "higher_risk") badgeClass = "badge-rose";
            if (demo.profile_id === "unusual_profile") badgeClass = "badge-amber";

            return (
              <div 
                key={demo.profile_id}
                className="finexa-card hover-lift"
                style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", cursor: "pointer" }}
                onClick={() => onSelectDemoProfile(demo)}
              >
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.75rem" }}>
                    <span className={`badge ${badgeClass}`}>
                      {demo.profile_id.replace("_", " ")}
                    </span>
                    <span style={{ fontSize: "0.8rem", color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}>
                      ₹{demo.financial_info.monthly_income.toLocaleString()}/mo
                    </span>
                  </div>

                  <h4 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--slate-900)", marginBottom: "0.3rem" }}>
                    {demo.applicant.full_name}
                  </h4>
                  <p style={{ fontSize: "0.82rem", color: "var(--text-secondary)", lineHeight: 1.5, marginBottom: "0.6rem" }}>
                    {demo.subtitle}
                  </p>

                  <div style={{ display: "flex", alignItems: "center", gap: "0.4rem", fontSize: "0.74rem", color: "var(--primary-800)", fontWeight: 600, marginBottom: "0.75rem" }}>
                    <span style={{ background: "var(--primary-50)", padding: "0.15rem 0.4rem", borderRadius: 4, border: "1px solid var(--primary-200)", fontFamily: "var(--font-mono)" }}>
                      {demo.account_number || demo.customer?.account_number || "ACC-78901234"}
                    </span>
                    <span style={{ color: "var(--primary-400)" }}>•</span>
                    <span style={{ color: "var(--primary-700)", fontFamily: "var(--font-mono)" }}>
                      {demo.ifsc_code || demo.customer?.ifsc_code || "SBIN0001234"}
                    </span>
                  </div>

                  <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", fontSize: "0.78rem", color: "var(--text-muted)", background: "var(--slate-50)", padding: "0.6rem 0.75rem", borderRadius: "var(--radius-sm)", border: "1px solid var(--slate-100)" }}>
                    <span>Requested: <strong>₹{demo.financial_info.requested_amount.toLocaleString()}</strong></span>
                    <span>•</span>
                    <span>{demo.financial_info.loan_duration} mos</span>
                    <span>•</span>
                    <span>{demo.financial_info.purpose}</span>
                  </div>
                </div>

                <div style={{ marginTop: "1.25rem", paddingTop: "0.75rem", borderTop: "1px solid var(--border-subtle)", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: "0.85rem", fontWeight: 600, color: "var(--primary-600)" }}>
                    Launch Assessment
                  </span>
                  <ArrowRight size={16} color="var(--primary-600)" />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="finexa-card" style={{ padding: "1.5rem" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.25rem", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--slate-900)" }}>
              Recent Assessments
            </h3>
            <p style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
              Secondary audit log of recently processed borrower applications.
            </p>
          </div>
          
          <button 
            onClick={() => onNavigate("assessments")}
            className="btn btn-secondary btn-sm"
          >
            View All History <ArrowRight size={14} />
          </button>
        </div>

        {recentApplications.length === 0 ? (
          <div style={{ padding: "2rem", textAlign: "center", color: "var(--text-muted)", fontSize: "0.9rem" }}>
            No assessments recorded yet. Click <strong>Start New Assessment</strong> above to create your first case.
          </div>
        ) : (
          <div className="finexa-table-container" style={{ border: "none" }}>
            <table className="finexa-table">
              <thead>
                <tr>
                  <th style={{ width: "14%", whiteSpace: "nowrap" }}>Application ID</th>
                  <th style={{ width: "23%", whiteSpace: "nowrap" }}>Applicant &amp; Account</th>
                  <th style={{ width: "12%", whiteSpace: "nowrap" }}>Amount</th>
                  <th style={{ width: "14%", whiteSpace: "nowrap" }}>Risk Score</th>
                  <th style={{ width: "12%", whiteSpace: "nowrap" }}>Officer Decision</th>
                  <th style={{ width: "10%", whiteSpace: "nowrap" }}>Status</th>
                  <th style={{ width: "8%", whiteSpace: "nowrap" }}>Date</th>
                  <th className="actions-col" style={{ width: "7%", whiteSpace: "nowrap", textAlign: "right" }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {recentApplications.map((app) => {
                  let riskBadge = "badge-neutral";
                  if (app.risk_category === "LOW RISK") riskBadge = "badge-emerald";
                  if (app.risk_category === "MODERATE RISK") riskBadge = "badge-amber";
                  if (app.risk_category === "HIGH RISK") riskBadge = "badge-rose";

                  let decBadge = "badge-neutral";
                  if (app.officer_decision === "Approved" || app.officer_decision === "Approve") decBadge = "badge-emerald";
                  if (app.officer_decision === "Rejected" || app.officer_decision === "Reject") decBadge = "badge-rose";
                  if (app.officer_decision === "Further Review" || app.officer_decision === "Withdrawal" || app.officer_decision === "Application Withdrawn") decBadge = "badge-amber";

                  return (
                    <tr key={app.id}>
                      <td style={{ fontFamily: "var(--font-mono)", fontWeight: 700, color: "var(--primary-700)", whiteSpace: "nowrap" }}>
                        <span
                          onClick={() => onViewApplication(app.id)}
                          style={{ cursor: "pointer", textDecoration: "underline", textUnderlineOffset: "3px" }}
                          title="Click to review assessment"
                        >
                          {app.application_id}
                        </span>
                      </td>
                      <td style={{ maxWidth: "240px" }}>
                        <div style={{ fontWeight: 600, color: "var(--slate-900)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={app.applicant_name}>
                          {app.applicant_name}
                        </div>
                        {app.account_number && (
                          <div 
                            style={{ fontSize: "0.7rem", color: "var(--primary-800)", fontFamily: "var(--font-mono)", marginTop: "0.15rem", display: "inline-flex", alignItems: "center", gap: "0.25rem", background: "var(--primary-50)", padding: "0.1rem 0.35rem", borderRadius: 4, border: "1px solid var(--primary-200)", fontWeight: 600, maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}
                            title={`${app.account_number} • ${app.ifsc_code || ""}`}
                          >
                            <span>{app.account_number}</span>
                            {app.ifsc_code && <span>• {app.ifsc_code}</span>}
                          </div>
                        )}
                      </td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        <strong style={{ display: "block" }}>{app.requested_amount ? `₹${app.requested_amount.toLocaleString()}` : "N/A"}</strong>
                        <span style={{ fontSize: "0.74rem", color: "var(--text-muted)", display: "block" }}>
                          {app.loan_duration} mos
                        </span>
                      </td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        {app.risk_score !== null ? (
                          <span className={`badge ${riskBadge}`} style={{ whiteSpace: "nowrap" }}>
                            {app.risk_score}/100 • {app.risk_category}
                          </span>
                        ) : (
                          <span style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>Pending ML</span>
                        )}
                      </td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        <span className={`badge ${decBadge}`} style={{ whiteSpace: "nowrap" }}>
                          {app.officer_decision || "Pending"}
                        </span>
                      </td>
                      <td style={{ fontSize: "0.8rem", color: "var(--text-secondary)", maxWidth: "120px" }}>
                        <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={app.status}>
                          {app.status}
                        </div>
                      </td>
                      <td style={{ fontSize: "0.82rem", color: "var(--slate-700)", fontWeight: 500, whiteSpace: "nowrap" }}>
                        {app.created_at ? new Date(app.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}
                      </td>
                      <td className="actions-col" style={{ whiteSpace: "nowrap", textAlign: "right" }}>
                        <button
                          onClick={() => onViewApplication(app.id)}
                          className="btn btn-primary btn-sm"
                          style={{ padding: "0.32rem 0.65rem", fontSize: "0.78rem", whiteSpace: "nowrap", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}
                          title="Review assessment"
                        >
                          <Eye size={13} /> Review
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
