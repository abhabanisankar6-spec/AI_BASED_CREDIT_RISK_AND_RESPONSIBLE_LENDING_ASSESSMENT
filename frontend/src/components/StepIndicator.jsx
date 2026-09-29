import React from "react";
import { Check } from "lucide-react";

export default function StepIndicator({ currentStep, setStep, maxReachedStep }) {
  const steps = [
    { number: 1, label: "1. Intake", displayNum: 1 },
    { number: 2, label: "2. Risk Assessment", displayNum: 2 },
    { number: 7, label: "3. Sanction Decision", displayNum: 3 }
  ];

  return (
    <div className="step-indicator-bar">
      {steps.map((s, idx) => {
        const isActive = currentStep === s.number;
        const isCompleted = currentStep > s.number;
        const isClickable = s.number <= (maxReachedStep || 1);

        return (
          <React.Fragment key={s.number}>
            <div
              className={`step-item ${isActive ? "active" : ""} ${isCompleted ? "completed" : ""}`}
              onClick={() => {
                if (isClickable && setStep) setStep(s.number);
              }}
              style={{ cursor: isClickable ? "pointer" : "not-allowed" }}
              title={isClickable ? `Jump to ${s.label}` : "Complete preceding step first"}
            >
              <div className="step-circle">
                {isCompleted ? <Check size={14} strokeWidth={3} /> : (s.displayNum || s.number)}
              </div>
              <span style={{ fontSize: "0.82rem" }}>{s.label}</span>
            </div>

            {idx < steps.length - 1 && (
              <div style={{
                flex: 1,
                height: 2,
                background: currentStep > s.number ? "var(--emerald-500)" : "var(--slate-200)",
                margin: "0 0.5rem",
                minWidth: 15,
                transition: "background 0.2s"
              }} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}
