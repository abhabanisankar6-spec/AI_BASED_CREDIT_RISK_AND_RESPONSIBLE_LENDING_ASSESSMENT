import React from "react";
import { 
  Shield,
  BrainCircuit, 
  Eye, 
  AlertTriangle, 
  Scale, 
  Activity, 
  Sliders, 
  ArrowRight, 
  CheckCircle, 
  FileCheck,
  Users
} from "lucide-react";
import FinexaLogo from "../components/FinexaLogo";

export default function LandingPage({ onNavigate }) {
  const capabilities = [
    {
      icon: BrainCircuit,
      title: "Instant Credit Risk Score",
      desc: "Analyzes applicant details like income, expenses, and job stability to calculate a clear credit risk score from 0 to 100.",
      badge: "Smart Scoring"
    },
    {
      icon: Eye,
      title: "Clear Score Explanations",
      desc: "Breaks down every score into easy-to-read green factors (which help the score) and red factors (which increase risk).",
      badge: "Understand Why"
    },
    {
      icon: AlertTriangle,
      title: "Unusual Profile Alerts",
      desc: "Highlights uncommon numbers or mismatched application details so loan officers can review them carefully without false accusations.",
      badge: "Smart Check"
    },
    {
      icon: Scale,
      title: "Fairness & Bias Checks",
      desc: "Automatically checks that loan evaluations remain fair, balanced, and equal across all applicant age groups and backgrounds.",
      badge: "Fair Lending"
    },
    {
      icon: Activity,
      title: "Accurate Default Odds",
      desc: "Calculates realistic repayment probabilities that match true historical credit patterns, avoiding over- or under-estimation.",
      badge: "Calibrated Risk"
    },
    {
      icon: Sliders,
      title: "Live What-If Simulator",
      desc: "Test different loan scenarios on the fly — adjust the requested amount or repayment duration to instantly see how the risk changes.",
      badge: "Interactive Testing"
    }
  ];

  const scrollToSection = (id) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div style={{ background: "#ffffff", minHeight: "100vh", position: "relative", overflowX: "hidden" }}>
      {/* Hero Section with Ambient Glows & Staggered Animations */}
      <section id="home" style={{
        padding: "5.5rem 2rem 4.5rem",
        maxWidth: 1200,
        margin: "0 auto",
        textAlign: "center",
        position: "relative"
      }}>
        {/* Ambient Decorative Lighting */}
        <div style={{
          position: "absolute",
          top: "-50px",
          left: "15%",
          width: 320,
          height: 320,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(37,99,235,0.12) 0%, rgba(255,255,255,0) 70%)",
          filter: "blur(30px)",
          pointerEvents: "none",
          zIndex: 0
        }} className="animate-pulse-glow" />

        <div style={{
          position: "absolute",
          top: "60px",
          right: "15%",
          width: 280,
          height: 280,
          borderRadius: "50%",
          background: "radial-gradient(circle, rgba(99,102,241,0.10) 0%, rgba(255,255,255,0) 70%)",
          filter: "blur(30px)",
          pointerEvents: "none",
          zIndex: 0
        }} className="animate-float" />

        <div style={{ position: "relative", zIndex: 1 }}>
          <div className="animate-slide-up pulse-badge" style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.35rem 0.9rem",
            background: "var(--primary-50)",
            border: "1px solid var(--primary-200)",
            borderRadius: 9999,
            color: "var(--primary-700)",
            fontSize: "0.82rem",
            fontWeight: 700,
            marginBottom: "1.5rem"
          }}>
            <Shield size={16} /> Smart Credit Assessment for Loan Officers
          </div>

          <h1 className="animate-slide-up delay-1" style={{
            fontSize: "3.2rem",
            fontWeight: 800,
            color: "var(--slate-900)",
            letterSpacing: "-0.03em",
            lineHeight: 1.15,
            maxWidth: 900,
            margin: "0 auto"
          }}>
            Smarter, Clearer, and Fairer Credit Decisions
          </h1>

          <p className="animate-slide-up delay-2" style={{
            fontSize: "1.2rem",
            color: "var(--slate-600)",
            maxWidth: 720,
            margin: "1.5rem auto 2.5rem",
            lineHeight: 1.6
          }}>
            A simple and transparent assistant built for loan officers in banks and financial institutions to review loan applications, understand credit risk, and make confident lending decisions.
          </p>

          <div className="animate-slide-up delay-3" style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "1rem", flexWrap: "wrap" }}>
            <button 
              onClick={() => onNavigate("login")} 
              className="btn btn-primary btn-lg"
              style={{ gap: "0.6rem" }}
            >
              Financial Officer Login <ArrowRight size={18} />
            </button>
            <button 
              onClick={() => scrollToSection("capabilities")} 
              className="btn btn-secondary btn-lg"
            >
              Explore Key Features
            </button>
          </div>
        </div>
      </section>

      {/* Core Mission Banner / About */}
      <section id="about" style={{ background: "var(--slate-900)", color: "#ffffff", padding: "3.5rem 2rem" }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "grid", gridTemplateColumns: "1fr 1.5fr", gap: "3rem", alignItems: "center" }}>
          <div>
            <span style={{ fontSize: "0.75rem", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--primary-400)", fontWeight: 700 }}>
              About Finexa AI • Why We Built This
            </span>
            <h2 style={{ fontSize: "1.8rem", fontWeight: 800, color: "#ffffff", marginTop: "0.4rem", letterSpacing: "-0.02em" }}>
              Clear Answers, Not Black-Box Mystery
            </h2>
          </div>
          <div>
            <p style={{ fontSize: "1.05rem", color: "var(--slate-300)", lineHeight: 1.6 }}>
              Most automated systems simply say "Approved" or "Rejected" without explaining why.
              <strong style={{ color: "#ffffff", display: "block", marginTop: "0.5rem" }}>
                Finexa AI is built differently: it shows exactly what factors shape each borrower's credit score, catches document differences, and helps loan officers make fair, responsible choices.
              </strong>
            </p>
          </div>
        </div>
      </section>

      {/* Capabilities Grid */}
      <section id="capabilities" style={{ padding: "5rem 2rem", maxWidth: 1200, margin: "0 auto" }}>
        <div style={{ textAlign: "center", marginBottom: "3.5rem" }}>
          <h2 style={{ fontSize: "2.2rem", fontWeight: 800, color: "var(--slate-900)" }}>
            Key Features & Capabilities
          </h2>
          <p style={{ fontSize: "1.05rem", color: "var(--text-muted)", marginTop: "0.5rem" }}>
            Everything you need to evaluate loan applications quickly, accurately, and fairly.
          </p>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(340px, 1fr))", gap: "1.75rem" }}>
          {capabilities.map((cap, i) => {
            const Icon = cap.icon;
            return (
              <div key={i} className="finexa-card card-interactive" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                <div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1.25rem" }}>
                    <div className="card-icon-wrapper" style={{
                      width: 44,
                      height: 44,
                      borderRadius: 12,
                      background: "var(--primary-50)",
                      color: "var(--primary-600)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center"
                    }}>
                      <Icon size={22} />
                    </div>
                    <span className="badge badge-primary" style={{ fontSize: "0.72rem" }}>
                      {cap.badge}
                    </span>
                  </div>

                  <h3 style={{ fontSize: "1.15rem", fontWeight: 700, color: "var(--slate-900)", marginBottom: "0.5rem" }}>
                    {cap.title}
                  </h3>
                  <p style={{ fontSize: "0.875rem", color: "var(--text-secondary)", lineHeight: 1.6 }}>
                    {cap.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4-Phase Officer Workflow */}
      <section id="workflow" style={{ background: "var(--slate-50)", padding: "4.5rem 2rem", borderTop: "1px solid var(--slate-200)", borderBottom: "1px solid var(--slate-200)" }}>
        <div style={{ maxWidth: 1200, margin: "0 auto" }}>
          <div style={{ textAlign: "center", marginBottom: "3rem" }}>
            <h2 style={{ fontSize: "2rem", fontWeight: 800 }}>
              How Finexa AI Works
            </h2>
            <p style={{ fontSize: "1rem", color: "var(--text-muted)", marginTop: "0.4rem" }}>
              A simple 4-step process for every loan consultation.
            </p>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1.5rem" }}>
            {[
              {
                step: "01",
                title: "Enter Details",
                desc: "Fill in basic applicant information, monthly income, current debts, and requested loan amount."
              },
              {
                step: "02",
                title: "Check Documents",
                desc: "Compare declared numbers against uploaded bank statements and salary slips to spot differences."
              },
              {
                step: "03",
                title: "Review AI Insights",
                desc: "View the calculated risk score, see what factors drove the score, and check for unusual patterns."
              },
              {
                step: "04",
                title: "Make Final Decision",
                desc: "Test what-if loan terms, verify fairness checks, and record your final approval or review decision."
              }
            ].map((phase, i) => (
              <div key={i} className="finexa-card step-card" style={{ position: "relative" }}>
                <div className="step-number" style={{ fontSize: "2rem", fontWeight: 900, color: "var(--primary-200)", fontFamily: "var(--font-mono)", marginBottom: "0.5rem" }}>
                  {phase.step}
                </div>
                <h4 style={{ fontSize: "1.05rem", fontWeight: 700, marginBottom: "0.5rem" }}>
                  {phase.title}
                </h4>
                <p style={{ fontSize: "0.85rem", color: "var(--text-secondary)", lineHeight: 1.5 }}>
                  {phase.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Institutional Footer */}
      <footer style={{ padding: "3rem 2rem", maxWidth: 1200, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "1rem" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
          <FinexaLogo size={28} />
          <span style={{ fontWeight: 800, color: "var(--slate-900)" }}>FINEXA AI</span>
          <span style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>• Intelligent Decision Support System</span>
        </div>
        <p style={{ fontSize: "0.8rem", color: "var(--text-muted)" }}>
          Designed for lending teams. Final credit approvals are always made by human loan officers.
        </p>
      </footer>
    </div>
  );
}
