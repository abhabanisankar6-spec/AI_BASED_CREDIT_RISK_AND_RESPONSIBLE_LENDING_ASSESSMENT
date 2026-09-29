import React, { useState, useEffect } from "react";
import { Search, Eye, Filter, FileText, ArrowRight, Download, Sliders } from "lucide-react";
import { api } from "../services/api";
import AssessmentReportModal from "../components/AssessmentReportModal";

export default function AssessmentsHistoryPage({ onStartNew, onReviewApplication }) {
  const [applications, setApplications] = useState([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);

  const fetchApps = async () => {
    setLoading(true);
    try {
      const data = await api.listApplications(search, statusFilter);
      setApplications(data);
    } catch (err) {
      console.error("Error fetching applications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApps();
  }, [search, statusFilter]);

  const handleViewReport = async (appId) => {
    try {
      const report = await api.getReport(appId);
      setSelectedReport(report);
    } catch (err) {
      alert("No final assessment report found. Opening interactive assessment workflow...");
      if (onReviewApplication) onReviewApplication(appId);
    }
  };

  return (
    <div className="page-body animate-fade-in" style={{ maxWidth: "100%", width: "100%" }}>
      {/* Header */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.75rem", flexWrap: "wrap", gap: "1rem" }}>
        <div>
          <span style={{ fontSize: "0.8rem", color: "var(--primary-600)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.04em" }}>
            Institutional Audit Log
          </span>
          <h1 style={{ fontSize: "1.85rem", fontWeight: 800, color: "var(--slate-900)", marginTop: "0.2rem" }}>
            Assessment History &amp; Records
          </h1>
          <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
            Search and inspect completed AI credit assessments and human lending determinations.
          </p>
        </div>

        <button onClick={onStartNew} className="btn btn-primary btn-sm">
          + New Credit Assessment
        </button>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="finexa-card" style={{ marginBottom: "1.5rem", padding: "1rem 1.25rem" }}>
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", alignItems: "center" }}>
          <div style={{ position: "relative", flex: 1, minWidth: 260 }}>
            <input
              type="text"
              className="form-input"
              placeholder="Search by Application ID, Applicant Name, Account No, or IFSC Code..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ paddingLeft: "2.5rem" }}
            />
            <Search size={16} color="var(--slate-400)" style={{ position: "absolute", left: "0.85rem", top: "50%", transform: "translateY(-50%)" }} />
          </div>

          <div style={{ width: 220 }}>
            <select
              className="form-select"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="">All Statuses</option>
              <option value="Decision: Approve">Decision: Approve</option>
              <option value="Decision: Reject">Decision: Reject</option>
              <option value="Decision: Withdrawal">Decision: Withdrawal</option>
              <option value="Decision: Approved">Decision: Approved (Legacy)</option>
              <option value="Decision: Rejected">Decision: Rejected (Legacy)</option>
              <option value="Information Saved">Information Saved</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="finexa-card" style={{ padding: 0 }}>
        {loading ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "var(--text-muted)" }}>
            Loading assessment records...
          </div>
        ) : applications.length === 0 ? (
          <div style={{ padding: "3rem", textAlign: "center", color: "var(--text-muted)" }}>
            No assessments found matching the search criteria.
          </div>
        ) : (
          <div className="finexa-table-container" style={{ border: "none" }}>
            <table className="finexa-table">
              <thead>
                <tr>
                  <th style={{ width: "13%", whiteSpace: "nowrap" }}>Application ID</th>
                  <th style={{ width: "23%", whiteSpace: "nowrap" }}>Applicant &amp; Account</th>
                  <th style={{ width: "15%", whiteSpace: "nowrap" }}>Occupation</th>
                  <th style={{ width: "11%", whiteSpace: "nowrap" }}>Amount</th>
                  <th style={{ width: "13%", whiteSpace: "nowrap" }}>Risk Score</th>
                  <th style={{ width: "9%", whiteSpace: "nowrap" }}>Decision</th>
                  <th style={{ width: "8%", whiteSpace: "nowrap" }}>Created Date</th>
                  <th className="actions-col" style={{ width: "16%", whiteSpace: "nowrap", textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => {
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
                          onClick={() => onReviewApplication && onReviewApplication(app.id)}
                          style={{ cursor: "pointer", textDecoration: "underline", textUnderlineOffset: "3px" }}
                          title="Click to review assessment"
                        >
                          {app.application_id}
                        </span>
                      </td>
                      <td style={{ maxWidth: "230px" }}>
                        <div style={{ fontWeight: 700, color: "var(--slate-900)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={app.applicant_name}>
                          {app.applicant_name}
                        </div>
                        {app.account_number && (
                          <div 
                            style={{ fontSize: "0.72rem", color: "var(--primary-800)", fontFamily: "var(--font-mono)", marginTop: "0.15rem", display: "inline-flex", alignItems: "center", gap: "0.25rem", background: "var(--primary-50)", padding: "0.1rem 0.4rem", borderRadius: 4, border: "1px solid var(--primary-200)", fontWeight: 600, whiteSpace: "nowrap", maxWidth: "100%", overflow: "hidden", textOverflow: "ellipsis" }}
                            title={`${app.account_number} • ${app.ifsc_code || ""}`}
                          >
                            <span>{app.account_number}</span>
                            {app.ifsc_code && <span>• {app.ifsc_code}</span>}
                          </div>
                        )}
                      </td>
                      <td style={{ color: "var(--text-secondary)", fontSize: "0.82rem" }}>
                        <div style={{ whiteSpace: "nowrap" }}>{app.age} yrs</div>
                        <div style={{ fontSize: "0.75rem", color: "var(--text-muted)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={app.occupation}>
                          {app.occupation}
                        </div>
                      </td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        <strong>{app.requested_amount ? `₹${app.requested_amount.toLocaleString()}` : "N/A"}</strong>
                        <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", display: "block" }}>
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
                      <td style={{ fontSize: "0.82rem", color: "var(--slate-700)", fontWeight: 500, whiteSpace: "nowrap" }}>
                        {app.created_at ? new Date(app.created_at).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}
                      </td>
                      <td className="actions-col" style={{ whiteSpace: "nowrap", textAlign: "right" }}>
                        <div style={{ display: "inline-flex", gap: "0.35rem", alignItems: "center", justifyContent: "flex-end" }}>
                          {app.officer_decision !== "Application Withdrawn" && app.officer_decision !== "Withdrawal" && app.officer_decision !== "Withdrawn" && (
                            <button
                              onClick={() => handleViewReport(app.id)}
                              className="btn btn-secondary btn-sm"
                              style={{ padding: "0.32rem 0.55rem", fontSize: "0.78rem", whiteSpace: "nowrap", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}
                              title="View Printable Dossier"
                            >
                              <FileText size={13} /> Dossier
                            </button>
                          )}
                          {onReviewApplication && (
                            <button
                              onClick={() => onReviewApplication(app.id)}
                              className="btn btn-primary btn-sm"
                              style={{ padding: "0.32rem 0.6rem", fontSize: "0.78rem", whiteSpace: "nowrap", display: "inline-flex", alignItems: "center", gap: "0.25rem" }}
                              title="Review 7-Step Assessment Workflow"
                            >
                              <Eye size={13} /> Review
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Printable Report Modal */}
      {selectedReport && (
        <AssessmentReportModal
          reportData={selectedReport}
          onClose={() => setSelectedReport(null)}
        />
      )}
    </div>
  );
}
