import React, { useState, useEffect, useRef, useMemo } from "react";
import { 
  CheckCircle2, 
  AlertTriangle, 
  ArrowRight, 
  ArrowLeft, 
  FileText, 
  ShieldCheck, 
  Sliders, 
  Printer, 
  HelpCircle,
  Sparkles,
  Upload,
  User,
  DollarSign,
  TrendingDown,
  TrendingUp,
  Scale,
  RefreshCw,
  Search,
  Building2,
  Landmark,
  Check,
  Lock,
  Edit3,
  RotateCcw
} from "lucide-react";
import StepIndicator from "../components/StepIndicator";
import ScoreGauge from "../components/ScoreGauge";
import AnomalyGauge from "../components/AnomalyGauge";
import ShapChart from "../components/ShapChart";
import ReliabilityChart from "../components/ReliabilityChart";
import FairnessChart from "../components/FairnessChart";
import StabilityTable from "../components/StabilityTable";
import AssessmentReportModal from "../components/AssessmentReportModal";
import KeyUnderwritingInsights, { generateUnderwritingInsights } from "../components/KeyUnderwritingInsights";
import { api } from "../services/api";

// Helper to map Gender + Marital Status to UCI ML personal_status feature
const computePersonalStatus = (gender, marital) => {
  const g = (gender || "Male").toLowerCase();
  const m = (marital || "Single").toLowerCase();
  if (g.includes("female") || g.includes("other") || g.includes("prefer")) {
    return "female div/dep/mar";
  }
  if (m.includes("divorced")) {
    return "male div/sep";
  }
  if (m.includes("married") || m.includes("widowed")) {
    return "male mar/wid";
  }
  return "male single";
};

const decodePersonalStatus = (pStatus) => {
  const p = (pStatus || "").toLowerCase();
  if (p.includes("female")) {
    return { gender: "Female", marital_status: "Married" };
  }
  if (p.includes("div/sep")) {
    return { gender: "Male", marital_status: "Divorced" };
  }
  if (p.includes("mar/wid")) {
    return { gender: "Male", marital_status: "Married" };
  }
  return { gender: "Male", marital_status: "Single" };
};

export default function AssessmentWorkflow({ initialDemoProfile, onFinish, existingAppId }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [maxReachedStep, setMaxReachedStep] = useState(1);
  const [applicationId, setApplicationId] = useState(null);
  const [appDbId, setAppDbId] = useState(existingAppId || null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [showReportModal, setShowReportModal] = useState(false);
  const [finalReportData, setFinalReportData] = useState(null);

  // Ref to the first manual field in Section D
  const requestedAmountInputRef = useRef(null);

  // Customer DB Lookup State
  const [accountNumber, setAccountNumber] = useState(() => {
    if (initialDemoProfile) {
      return initialDemoProfile.account_number || initialDemoProfile.customer?.account_number || "";
    }
    return "";
  });
  const [ifscCode, setIfscCode] = useState(() => {
    if (initialDemoProfile) {
      return initialDemoProfile.ifsc_code || initialDemoProfile.customer?.ifsc_code || "";
    }
    return "";
  });
  const [customerLookupLoading, setCustomerLookupLoading] = useState(false);
  const [customerLookupError, setCustomerLookupError] = useState("");
  const [customerLookupSuccess, setCustomerLookupSuccess] = useState(() => {
    if (initialDemoProfile) {
      const bName = initialDemoProfile.bank_name || initialDemoProfile.customer?.bank_name || "State Bank of India";
      const brName = initialDemoProfile.branch_name || initialDemoProfile.customer?.branch_name || "Main Lending Branch";
      return `✓ Verified Customer Profile Loaded from Banking Database (${initialDemoProfile.applicant?.full_name || ""} • ${bName}, ${brName})`;
    }
    return "";
  });
  const [customerLoaded, setCustomerLoaded] = useState(() => !!(initialDemoProfile || existingAppId));

  // Form State (Section A, B, C, D)
  const [formData, setFormData] = useState(() => {
    let initGender = "";
    let initMarital = "";
    if (initialDemoProfile?.applicant) {
      if (initialDemoProfile.applicant.gender) {
        initGender = initialDemoProfile.applicant.gender;
      }
      if (initialDemoProfile.applicant.marital_status) {
        initMarital = initialDemoProfile.applicant.marital_status;
      } else if (initialDemoProfile.applicant.personal_status) {
        const decoded = decodePersonalStatus(initialDemoProfile.applicant.personal_status);
        initGender = decoded.gender;
        initMarital = decoded.marital_status;
      }
    }
    return {
      full_name: initialDemoProfile ? initialDemoProfile.applicant.full_name : "",
      age: initialDemoProfile ? initialDemoProfile.applicant.age : "",
      gender: initGender,
      marital_status: initMarital,
      employment_status: initialDemoProfile ? initialDemoProfile.applicant.employment_status : "",
      occupation: initialDemoProfile ? initialDemoProfile.applicant.occupation : "",
      years_employed: initialDemoProfile ? initialDemoProfile.applicant.years_employed : "",
      phone: initialDemoProfile ? initialDemoProfile.applicant.phone : "",
      housing: initialDemoProfile ? initialDemoProfile.applicant.housing : "",
      dependents: initialDemoProfile ? initialDemoProfile.applicant.dependents : "",
      personal_status: initialDemoProfile ? initialDemoProfile.applicant.personal_status : "",
      cibil_score: initialDemoProfile ? (initialDemoProfile.customer?.cibil_score || initialDemoProfile.applicant?.cibil_score || initialDemoProfile.financial_info?.cibil_score || 750) : 750,
      monthly_income: initialDemoProfile ? initialDemoProfile.financial_info.monthly_income : "",
      monthly_expenses: initialDemoProfile ? initialDemoProfile.financial_info.monthly_expenses : "",
      existing_debts: initialDemoProfile ? initialDemoProfile.financial_info.existing_debts : "",
      requested_amount: initialDemoProfile ? initialDemoProfile.financial_info.requested_amount : "",
      loan_duration: initialDemoProfile ? initialDemoProfile.financial_info.loan_duration : "",
      purpose: initialDemoProfile ? initialDemoProfile.financial_info.purpose : "",
      checking_status: initialDemoProfile ? initialDemoProfile.financial_info.checking_status : "",
      savings_status: initialDemoProfile ? initialDemoProfile.financial_info.savings_status : "",
      credit_history: initialDemoProfile ? initialDemoProfile.financial_info.credit_history : "",
      installment_commitment: initialDemoProfile ? initialDemoProfile.financial_info.installment_commitment : "",
      residence_since: initialDemoProfile ? initialDemoProfile.financial_info.residence_since : "",
      property_magnitude: initialDemoProfile ? initialDemoProfile.financial_info.property_magnitude : "",
      other_parties: initialDemoProfile ? initialDemoProfile.financial_info.other_parties : "none",
      existing_credits: initialDemoProfile ? initialDemoProfile.financial_info.existing_credits : 1,
      job: initialDemoProfile ? initialDemoProfile.financial_info.job : "",
      num_dependents: initialDemoProfile ? initialDemoProfile.financial_info.num_dependents : 1,
      own_telephone: initialDemoProfile ? initialDemoProfile.financial_info.own_telephone : "yes",
      foreign_worker: initialDemoProfile ? initialDemoProfile.financial_info.foreign_worker : "no"
    };
  });

  // Step 2 ML Prediction State & AI Recommendation
  const [predictionData, setPredictionData] = useState(null);
  const [aiRecommendation, setAiRecommendation] = useState(null);

  // Step 3 SHAP State
  const [shapData, setShapData] = useState(null);

  // Step 4 Anomaly State
  const [anomalyData, setAnomalyData] = useState(null);

  // Step 5 Responsible AI State
  const [fairnessData, setFairnessData] = useState(null);
  const [calibrationData, setCalibrationData] = useState(null);
  const [stabilityData, setStabilityData] = useState(null);

  // Step 6 Future Risk Scenario State
  const [scenarioForm, setScenarioForm] = useState({
    monthly_income: initialDemoProfile ? initialDemoProfile.financial_info.monthly_income : 75000,
    requested_amount: initialDemoProfile ? initialDemoProfile.financial_info.requested_amount : 30000,
    loan_duration: initialDemoProfile ? initialDemoProfile.financial_info.loan_duration : 24,
    existing_debts: initialDemoProfile ? initialDemoProfile.financial_info.existing_debts : 0,
    checking_status: initialDemoProfile ? initialDemoProfile.financial_info.checking_status : ">=200",
    savings_status: initialDemoProfile ? initialDemoProfile.financial_info.savings_status : ">=1000"
  });
  const [scenarioResult, setScenarioResult] = useState(null);
  const [scenarioLoading, setScenarioLoading] = useState(false);
  const scenarioTimerRef = useRef(null);
  const [futureRiskOverview, setFutureRiskOverview] = useState(null);
  const [scenarioComparison, setScenarioComparison] = useState([]);

  // Step 7 Human Decision State
  const [decision, setDecision] = useState("Approve"); // "Approve", "Reject", "Withdrawal"
  const [officerApprovedAmount, setOfficerApprovedAmount] = useState("");
  const [officerRemarks, setOfficerRemarks] = useState("");
  const [interestRate, setInterestRate] = useState(10.5);
  const [collateral, setCollateral] = useState("Standard Lien");

  // Dynamic EMI Calculation based on Approved Amount, Interest Rate, and Tenure
  const calculatedEmi = useMemo(() => {
    const p = Number(officerApprovedAmount !== "" ? officerApprovedAmount : (formData.requested_amount || 0));
    const r = (Number(interestRate) || 10.5) / 12 / 100;
    const n = Number(formData.loan_duration) || 24;
    if (p <= 0 || n <= 0) return 0;
    if (r <= 0) return Math.round(p / n);
    const emi = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    return Math.round(emi);
  }, [officerApprovedAmount, formData.requested_amount, interestRate, formData.loan_duration]);

  // Load existing application if passed
  useEffect(() => {
    async function loadExisting() {
      if (!existingAppId) return;
      setLoading(true);
      try {
        const app = await api.getApplicationDetail(existingAppId);
        setAppDbId(app.id);
        setApplicationId(app.application_id);
        if (app.account_number) setAccountNumber(app.account_number);
        if (app.ifsc_code) setIfscCode(app.ifsc_code);

        if (app.applicant && app.financial_info) {
          let g = app.applicant.gender || "Male";
          let m = app.applicant.marital_status || "Single";
          if (!app.applicant.gender && app.applicant.personal_status) {
            const decoded = decodePersonalStatus(app.applicant.personal_status);
            g = decoded.gender;
            m = decoded.marital_status;
          }
          setFormData({
            ...app.applicant,
            gender: g,
            marital_status: m,
            ...app.financial_info
          });
          setCustomerLoaded(true);
          const accStr = app.account_number ? ` • Account: ${app.account_number}` : "";
          const ifscStr = app.ifsc_code ? ` / IFSC: ${app.ifsc_code}` : "";
          setCustomerLookupSuccess(`✓ Verified Application & Customer Record Loaded (${app.applicant.full_name}${accStr}${ifscStr})`);
        }
        if (app.latest_assessment) {
          setPredictionData({
            risk_score: app.latest_assessment.risk_score,
            risk_probability: app.latest_assessment.risk_probability,
            risk_category: app.latest_assessment.risk_category,
            model_comparison: {
              rf_risk_score: app.latest_assessment.rf_risk_score || app.latest_assessment.risk_score,
              random_forest_probability: app.latest_assessment.risk_probability
            }
          });
          if (app.latest_assessment.ai_recommended_amount) {
            const reqAmt = Number(app.financial_info?.requested_amount || 5000);
            const recAmt = Number(app.latest_assessment.ai_recommended_amount || reqAmt);
            const mIncome = Number(app.financial_info?.monthly_income || 0);
            const mExpenses = Number(app.financial_info?.monthly_expenses || 0);
            const mDebts = Number(app.financial_info?.existing_debts || 0);
            const duration = Number(app.financial_info?.loan_duration || 24);
            const rScore = app.latest_assessment.risk_score ?? 10;
            const rProb = app.latest_assessment.risk_probability ?? 0.098;
            const rCat = app.latest_assessment.risk_category || "LOW RISK";

            const monthlyRate = (10.5 / 100.0) / 12.0;
            const estEmi = duration > 0 && monthlyRate > 0 
              ? Math.round((recAmt * monthlyRate) / (1.0 - Math.pow(1.0 + monthlyRate, -duration))) 
              : Math.round(recAmt * 0.046);
            const dispIncome = Math.max(0, mIncome - mExpenses);
            const dti = mIncome > 0 ? Number((((mDebts + estEmi) / mIncome) * 100).toFixed(1)) : 9.2;

            const bullets = generateUnderwritingInsights({
              risk_score: rScore,
              risk_probability: rProb,
              risk_category: rCat,
              requested_amount: reqAmt,
              recommended_amount: recAmt,
              monthly_income: mIncome,
              monthly_expenses: mExpenses,
              monthly_disposable_income: dispIncome,
              estimated_monthly_emi: estEmi,
              projected_dti_ratio: dti,
              savings_status: app.financial_info?.savings_status,
              checking_status: app.financial_info?.checking_status,
              existing_debts: mDebts,
              loan_duration: duration
            });

            setAiRecommendation({
              recommended_amount: recAmt,
              requested_amount: reqAmt,
              estimated_monthly_emi: estEmi,
              projected_dti_ratio: dti,
              monthly_income: mIncome,
              monthly_expenses: mExpenses,
              monthly_disposable_income: dispIncome,
              risk_tier: rCat,
              risk_score: rScore,
              risk_probability: rProb <= 1.0 ? Number((rProb * 100).toFixed(1)) : Number(rProb.toFixed(1)),
              rationale: app.latest_assessment.ai_recommendation_rationale,
              bullet_points: bullets
            });
          }
          setDecision(app.latest_assessment.officer_decision || "Approve");
          setOfficerApprovedAmount(app.latest_assessment.officer_approved_amount || app.financial_info?.requested_amount || "");
          setOfficerRemarks(app.latest_assessment.officer_notes || "");
          setInterestRate(app.latest_assessment.interest_rate_offered || 10.5);
          setCollateral(app.latest_assessment.collateral_requirement || "Standard Lien");
        }
        setMaxReachedStep(7);

        // Auto-focus on first manual field in Section D and smoothly scroll into view
        setTimeout(() => {
          if (requestedAmountInputRef.current) {
            requestedAmountInputRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
            requestedAmountInputRef.current.focus({ preventScroll: true });
          }
        }, 200);
      } catch (err) {
        console.error("Error loading existing application:", err);
      } finally {
        setLoading(false);
      }
    }
    loadExisting();
  }, [existingAppId]);

  // Load demo profile if passed
  useEffect(() => {
    if (initialDemoProfile && !existingAppId) {
      const { applicant, financial_info } = initialDemoProfile;
      let g = applicant.gender || "Male";
      let m = applicant.marital_status || "Single";
      if (!applicant.gender && applicant.personal_status) {
        const decoded = decodePersonalStatus(applicant.personal_status);
        g = decoded.gender;
        m = decoded.marital_status;
      }

      const accNum = initialDemoProfile.account_number || initialDemoProfile.customer?.account_number || "";
      const ifsc = initialDemoProfile.ifsc_code || initialDemoProfile.customer?.ifsc_code || "";
      const bName = initialDemoProfile.bank_name || initialDemoProfile.customer?.bank_name || "State Bank of India";
      const brName = initialDemoProfile.branch_name || initialDemoProfile.customer?.branch_name || "Main Lending Branch";

      setAccountNumber(accNum);
      setIfscCode(ifsc);
      setCustomerLoaded(true);
      setCustomerLookupError("");
      setCustomerLookupSuccess(`✓ Verified Customer Profile Loaded from Banking Database (${applicant.full_name} • ${bName}, ${brName})`);

      setFormData({
        ...applicant,
        gender: g,
        marital_status: m,
        ...financial_info
      });
      setScenarioForm({
        monthly_income: financial_info.monthly_income,
        requested_amount: financial_info.requested_amount,
        loan_duration: financial_info.loan_duration,
        existing_debts: financial_info.existing_debts,
        checking_status: financial_info.checking_status,
        savings_status: financial_info.savings_status
      });

      // Auto-focus on first manual field in Section D and smoothly scroll into view
      setTimeout(() => {
        if (requestedAmountInputRef.current) {
          requestedAmountInputRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
          requestedAmountInputRef.current.focus({ preventScroll: true });
        }
      }, 150);
    }
  }, [initialDemoProfile, existingAppId]);

  // Auto-fetch data for active steps when navigated
  useEffect(() => {
    if (!appDbId) return;

    if (currentStep === 2) {
      if (!predictionData) handleRunPredictionStep2();
      if (!shapData) handleLoadShapStep3();
      if (!anomalyData) handleLoadAnomalyStep4();
    }
  }, [currentStep, appDbId]);


  const updateField = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const advanceStep = (step) => {
    setCurrentStep(step);
    if (step > maxReachedStep) {
      setMaxReachedStep(step);
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  // Customer Auto-Fill Handler
  const applyCustomerRecord = (c) => {
    setCustomerLookupError("");
    setCustomerLookupSuccess(`✓ Customer Found — Information retrieved successfully (${c.full_name} • ${c.bank_name}, ${c.branch_name})`);
    setCustomerLoaded(true);
    
    let g = c.gender || "Male";
    let m = c.marital_status || "Single";
    if (!c.gender && c.personal_status) {
      const decoded = decodePersonalStatus(c.personal_status);
      g = decoded.gender;
      m = decoded.marital_status;
    }

    setFormData((prev) => ({
      ...prev,
      full_name: c.full_name,
      age: c.age,
      gender: g,
      marital_status: m,
      employment_status: c.employment_status,
      occupation: c.occupation,
      years_employed: c.years_employed,
      phone: c.phone,
      housing: c.housing,
      dependents: c.dependents,
      personal_status: c.personal_status,
      cibil_score: c.cibil_score || 750,
      monthly_income: c.monthly_income,
      monthly_expenses: c.monthly_expenses,
      existing_debts: c.existing_debts,
      checking_status: c.checking_status,
      savings_status: c.savings_status,
      credit_history: c.credit_history,
      installment_commitment: c.installment_commitment,
      residence_since: c.residence_since,
      property_magnitude: c.property_magnitude,
      other_parties: c.other_parties,
      existing_credits: c.existing_credits,
      job: c.job,
      num_dependents: c.num_dependents,
      own_telephone: c.own_telephone,
      foreign_worker: c.foreign_worker
      // Note: requested_amount, loan_duration, and purpose are KEPT as manual officer inputs!
    }));

    // Auto-focus on first manual field in Section D and smoothly scroll into view
    setTimeout(() => {
      if (requestedAmountInputRef.current) {
        requestedAmountInputRef.current.scrollIntoView({ behavior: "smooth", block: "center" });
        requestedAmountInputRef.current.focus({ preventScroll: true });
      }
    }, 150);
  };

  const handleCustomerLookup = async () => {
    if (!accountNumber.trim() || !ifscCode.trim()) {
      setCustomerLookupError("Please enter both Account Number and IFSC Code to search the customer database.");
      return;
    }
    setCustomerLookupLoading(true);
    setCustomerLookupError("");
    setCustomerLookupSuccess("");
    try {
      const cust = await api.lookupCustomer(accountNumber.trim(), ifscCode.trim());
      applyCustomerRecord(cust);
    } catch (err) {
      setCustomerLookupSuccess("");
      setCustomerLoaded(false);
      setCustomerLookupError("⚠ Customer not found. Please verify the Account Number and IFSC Code.");
      // Clear out the customer fields so no fake/placeholder data remains
      setFormData((prev) => ({
        ...prev,
        full_name: "",
        age: "",
        gender: "",
        marital_status: "",
        employment_status: "",
        occupation: "",
        years_employed: "",
        phone: "",
        housing: "",
        dependents: "",
        personal_status: "",
        monthly_income: "",
        monthly_expenses: "",
        existing_debts: "",
        checking_status: "",
        savings_status: "",
        credit_history: "",
        installment_commitment: "",
        residence_since: "",
        property_magnitude: "",
        other_parties: "none",
        existing_credits: 1,
        job: "",
        num_dependents: 1,
        own_telephone: "yes",
        foreign_worker: "no"
      }));
    } finally {
      setCustomerLookupLoading(false);
    }
  };

  const handleResetCustomer = () => {
    setCustomerLoaded(false);
    setAccountNumber("");
    setIfscCode("");
    setCustomerLookupSuccess("");
    setCustomerLookupError("");
    setFormData((prev) => ({
      ...prev,
      full_name: "",
      age: "",
      gender: "",
      marital_status: "",
      employment_status: "",
      occupation: "",
      years_employed: "",
      phone: "",
      housing: "",
      dependents: "",
      personal_status: "",
      monthly_income: "",
      monthly_expenses: "",
      existing_debts: "",
      checking_status: "",
      savings_status: "",
      credit_history: "",
      installment_commitment: "",
      residence_since: "",
      property_magnitude: "",
      other_parties: "none",
      existing_credits: 1,
      job: "",
      num_dependents: 1,
      own_telephone: "yes",
      foreign_worker: "no"
    }));
  };

  // Step 1: Save Application & Applicant
  const handleSaveStep1 = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    // 1. Validation: Customer must be fetched from DB
    if (!customerLoaded || !formData.full_name || !formData.age || formData.monthly_income === "" || formData.monthly_income === null) {
      setErrorMsg("⚠ Customer information is required. Please search and retrieve a valid customer from the database using Account Number and IFSC Code before proceeding.");
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    // 2. Validation: Current Loan details
    if (!formData.requested_amount || Number(formData.requested_amount) <= 0) {
      setErrorMsg("⚠ Please enter a valid Requested Loan Amount in the Current Loan Terms section.");
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    if (!formData.loan_duration || Number(formData.loan_duration) < 4 || Number(formData.loan_duration) > 72) {
      setErrorMsg("⚠ Please enter a valid Loan Duration between 4 and 72 months.");
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    if (!formData.purpose) {
      setErrorMsg("⚠ Please select a Loan Purpose for this application.");
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }

    setLoading(true);

    try {
      const pStatus = computePersonalStatus(formData.gender, formData.marital_status);
      const payload = {
        account_number: accountNumber.trim() || null,
        ifsc_code: ifscCode.trim() || null,
        applicant: {
          full_name: formData.full_name,
          age: Number(formData.age),
          cibil_score: Number(formData.cibil_score) || 750,
          gender: formData.gender || "Male",
          marital_status: formData.marital_status || "Single",
          employment_status: formData.employment_status || "Employed",
          occupation: formData.occupation || "Professional",
          years_employed: formData.years_employed || "1<=X<4",
          phone: formData.phone || "",
          housing: formData.housing || "own",
          dependents: Number(formData.dependents) || 1,
          personal_status: pStatus
        },
        financial_info: {
          cibil_score: Number(formData.cibil_score) || 750,
          monthly_income: Number(formData.monthly_income),
          monthly_expenses: Number(formData.monthly_expenses) || 0,
          existing_debts: Number(formData.existing_debts) || 0,
          requested_amount: Number(formData.requested_amount),
          loan_duration: Number(formData.loan_duration),
          purpose: formData.purpose,
          checking_status: formData.checking_status || ">=200",
          savings_status: formData.savings_status || ">=1000",
          credit_history: formData.credit_history || "all paid",
          installment_commitment: Number(formData.installment_commitment) || 2,
          residence_since: Number(formData.residence_since) || 2,
          property_magnitude: formData.property_magnitude || "real estate",
          other_parties: formData.other_parties || "none",
          existing_credits: Number(formData.existing_credits) || 1,
          job: formData.job || "skilled employee / official",
          num_dependents: Number(formData.num_dependents) || 1,
          own_telephone: formData.own_telephone || "yes",
          foreign_worker: formData.foreign_worker || "no"
        }
      };

      let res;
      let targetId = appDbId;
      if (appDbId) {
        res = await api.updateApplication(appDbId, payload);
      } else {
        res = await api.createApplication(payload);
        targetId = res.id;
        setAppDbId(res.id);
        setApplicationId(res.application_id);
      }

      setScenarioForm({
        monthly_income: Number(formData.monthly_income),
        requested_amount: Number(formData.requested_amount),
        loan_duration: Number(formData.loan_duration),
        existing_debts: Number(formData.existing_debts),
        checking_status: formData.checking_status,
        savings_status: formData.savings_status
      });

      // Clear downstream cached artifacts so they are freshly calculated
      setShapData(null);
      setAnomalyData(null);
      setFairnessData(null);
      setCalibrationData(null);
      setStabilityData(null);
      setScenarioResult(null);

      // Immediately run fresh XGBoost inference for targetId
      const predRes = await api.predictRisk(targetId);
      setPredictionData(predRes.prediction);
      setAnomalyData(predRes.anomaly);
      if (predRes.ai_recommendation) {
        setAiRecommendation(predRes.ai_recommendation);
        setOfficerApprovedAmount(predRes.ai_recommendation.recommended_amount);
      }
      if (predRes.future_risk_overview) {
        setFutureRiskOverview(predRes.future_risk_overview);
      }
      if (predRes.scenario_comparison) {
        setScenarioComparison(predRes.scenario_comparison);
      }

      // Concurrently trigger SHAP explanation fetch
      api.getExplanation(targetId).then((shapRes) => setShapData(shapRes)).catch(() => {});

      advanceStep(2);
    } catch (err) {
      setErrorMsg(err.message || "Failed to save application");
    } finally {
      setLoading(false);
    }
  };

  // Step 2: Run Real AI Risk Prediction
  const handleRunPredictionStep2 = async (overrideId = null) => {
    const idToUse = overrideId || appDbId;
    if (!idToUse) return;
    setLoading(true);
    setErrorMsg("");

    try {
      const res = await api.predictRisk(idToUse);
      setPredictionData(res.prediction);
      setAnomalyData(res.anomaly);
      if (res.ai_recommendation) {
        setAiRecommendation(res.ai_recommendation);
        if (!officerApprovedAmount) {
          setOfficerApprovedAmount(res.ai_recommendation.recommended_amount);
        }
      }
      if (res.future_risk_overview) {
        setFutureRiskOverview(res.future_risk_overview);
      }
      if (res.scenario_comparison) {
        setScenarioComparison(res.scenario_comparison);
      }

      // Concurrently update SHAP
      api.getExplanation(idToUse).then((shapRes) => setShapData(shapRes)).catch(() => {});
    } catch (err) {
      setErrorMsg(err.message || "Prediction failed");
    } finally {
      setLoading(false);
    }
  };

  // Step 3: Fetch SHAP
  const handleLoadShapStep3 = async () => {
    if (!appDbId) return;
    setLoading(true);
    try {
      const res = await api.getExplanation(appDbId);
      setShapData(res);
    } catch (err) {
      setErrorMsg(err.message || "Failed to load SHAP explanation");
    } finally {
      setLoading(false);
    }
  };

  // Step 4: Fetch Anomaly
  const handleLoadAnomalyStep4 = async () => {
    if (!appDbId) return;
    setLoading(true);
    try {
      const res = await api.getAnomaly(appDbId);
      setAnomalyData(res);
    } catch (err) {
      setErrorMsg(err.message || "Failed to load anomaly detection");
    } finally {
      setLoading(false);
    }
  };

  // Step 5: Fetch Responsible AI Data
  const handleLoadResponsibleAIStep5 = async () => {
    if (!appDbId) return;
    setLoading(true);
    try {
      const [fairness, calib, stab] = await Promise.all([
        api.getFairness(appDbId),
        api.getCalibration(appDbId),
        api.getStability(appDbId)
      ]);
      setFairnessData(fairness);
      setCalibrationData(calib);
      setStabilityData(stab);
    } catch (err) {
      setErrorMsg(err.message || "Failed to load Responsible AI metrics");
    } finally {
      setLoading(false);
    }
  };

  // Step 6: Update Scenario Form Fields locally without auto-running
  const handleScenarioFieldChange = (field, value) => {
    setScenarioForm((prev) => ({ ...prev, [field]: value }));
  };

  // Step 6: Run Future Risk Scenario (Triggered exclusively on Run What-If Simulation button click)
  const handleRunScenarioStep6 = async () => {
    if (!appDbId) return;
    setScenarioLoading(true);
    setErrorMsg("");
    try {
      const payload = {
        monthly_income: Number(scenarioForm.monthly_income),
        requested_amount: Number(scenarioForm.requested_amount),
        loan_duration: Number(scenarioForm.loan_duration),
        existing_debts: Number(scenarioForm.existing_debts || 0),
        checking_status: scenarioForm.checking_status,
        savings_status: scenarioForm.savings_status
      };
      const res = await api.runScenario(appDbId, payload);
      setScenarioResult(res);
      if (res.future_risk_overview) {
        setFutureRiskOverview(res.future_risk_overview);
      }
      if (res.scenario_comparison) {
        setScenarioComparison(res.scenario_comparison);
      }
      if (res.ai_recommendation) {
        setAiRecommendation(res.ai_recommendation);
      }
    } catch (err) {
      console.error("Scenario evaluation error:", err);
      setErrorMsg(err.message || "Failed to evaluate scenario");
    } finally {
      setScenarioLoading(false);
    }
  };

  // Step 7: Save Final Decision
  const handleSaveDecisionStep7 = async () => {
    if (!appDbId) return;
    setErrorMsg("");

    // Remarks is mandatory for all 3 decisions
    if (!officerRemarks || !officerRemarks.trim()) {
      setErrorMsg("⚠ Please enter your remarks and underwriting justification before completing the assessment.");
      return;
    }

    let payload;
    if (decision === "Approve") {
      const finalAmt = officerApprovedAmount !== "" ? Number(officerApprovedAmount) : Number(formData.requested_amount);
      if (isNaN(finalAmt) || finalAmt <= 0) {
        setErrorMsg("⚠ Please enter a valid Officer Approved Amount.");
        return;
      }
      payload = {
        decision: "Approve",
        officer_approved_amount: finalAmt,
        officer_remarks: officerRemarks.trim(),
        officer_notes: officerRemarks.trim(),
        interest_rate_offered: Number(interestRate) || 10.5,
        collateral_requirement: collateral || "Standard Lien"
      };
    } else {
      // Reject or Withdrawal
      payload = {
        decision: decision,
        officer_approved_amount: 0,
        officer_remarks: officerRemarks.trim(),
        officer_notes: officerRemarks.trim(),
        interest_rate_offered: null,
        collateral_requirement: null
      };
    }

    setLoading(true);
    try {
      await api.saveDecision(appDbId, payload);
      if (decision === "Withdrawal") {
        setShowReportModal(false);
        onFinish();
      } else {
        const report = await api.getReport(appDbId);
        setFinalReportData(report);
        setShowReportModal(true);
      }
    } catch (err) {
      setErrorMsg(err.message || "Failed to finalize decision");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <div className={`page-body animate-fade-in ${showReportModal ? "no-print" : ""}`} style={{ maxWidth: 1140 }}>
        {/* Assessment Header Bar */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", flexWrap: "wrap", gap: "1rem" }}>
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
              <h1 style={{ fontSize: "1.65rem", fontWeight: 800 }}>
                Credit Risk Assessment
              </h1>
              {applicationId && (
                <span className="mono-tag" style={{ background: "var(--primary-50)", color: "var(--primary-700)", padding: "0.25rem 0.6rem", borderRadius: 6, border: "1px solid var(--primary-200)" }}>
                  {applicationId}
                </span>
              )}
            </div>
          </div>

          <button 
            onClick={onFinish}
            className="btn btn-secondary btn-sm"
          >
            Exit Assessment
          </button>
        </div>

        {/* 8-Step Interactive Step Bar */}
        <StepIndicator 
          currentStep={currentStep} 
          setStep={setCurrentStep} 
          maxReachedStep={maxReachedStep} 
        />

        {errorMsg && (
          <div style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            padding: "0.85rem 1.25rem",
            background: "var(--rose-50)",
            border: "1px solid var(--rose-200)",
            borderRadius: "var(--radius-md)",
            color: "var(--rose-700)",
            fontSize: "0.85rem",
            marginBottom: "1.5rem"
          }}>
            <AlertTriangle size={18} />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* =======================================================
            STEP 1: BORROWER INFORMATION & CUSTOMER DB AUTO-FILL
        ======================================================= */}
        {currentStep === 1 && (() => {
          const readOnlyStyle = {
            backgroundColor: "#f8fafc",
            borderColor: customerLoaded ? "#cbd5e1" : "#e2e8f0",
            color: customerLoaded ? "#1e293b" : "#94a3b8",
            fontWeight: customerLoaded ? 600 : 400,
            cursor: "default"
          };

          return (
            <div className="finexa-card animate-fade-in">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", borderBottom: "1px solid var(--border-subtle)", paddingBottom: "1rem" }}>
                <div>
                  <h2 style={{ fontSize: "1.25rem", fontWeight: 800 }}>
                    Step 1: Borrower &amp; Financial Information
                  </h2>
                  <p style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
                    Lookup borrower from core customer database for instant auto-fill, then enter current loan details.
                  </p>
                </div>
                <div style={{ fontSize: "0.78rem", color: "var(--text-muted)", background: "var(--slate-100)", padding: "0.3rem 0.75rem", borderRadius: 6 }}>
                  {applicationId ? `Loaded: ${applicationId}` : "Application ID auto-generated upon saving"}
                </div>
              </div>

              {/* Customer Database Lookup & Auto-Fill Panel */}
              <div style={{
                background: "linear-gradient(135deg, rgba(37,99,235,0.06) 0%, rgba(59,130,246,0.02) 100%)",
                border: "1.5px solid var(--primary-200)",
                borderRadius: "var(--radius-lg)",
                padding: "1.35rem 1.5rem",
                marginBottom: "2rem"
              }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.85rem", flexWrap: "wrap", gap: "0.5rem" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                    <div style={{ width: 32, height: 32, borderRadius: 8, background: "var(--primary-600)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff" }}>
                      <Search size={16} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: "0.98rem", fontWeight: 700, color: "var(--slate-900)", margin: 0 }}>
                        Customer Database Search &amp; Auto-Fill
                      </h3>
                      <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", margin: "0.1rem 0 0 0" }}>
                        Enter Borrower Account Number and Branch IFSC Code to automatically populate existing demographic and banking records.
                      </p>
                    </div>
                  </div>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: customerLoaded ? "1fr 1fr" : "1fr 1fr auto", gap: "1rem", alignItems: "flex-end" }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ fontSize: "0.8rem", fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span>Bank Account Number</span>
                      {customerLoaded && (
                        <span style={{ fontSize: "0.7rem", color: "var(--primary-700)", fontWeight: 700, display: "flex", alignItems: "center", gap: "0.2rem" }}>
                          <Lock size={11} /> Auto-Filled
                        </span>
                      )}
                    </label>
                    <div style={{ position: "relative" }}>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Enter Bank Account Number"
                        value={accountNumber}
                        onChange={(e) => setAccountNumber(e.target.value)}
                        readOnly={customerLoaded}
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontWeight: customerLoaded ? 700 : 500,
                          backgroundColor: customerLoaded ? "var(--slate-50)" : "#ffffff",
                          borderColor: customerLoaded ? "var(--slate-300)" : "var(--border-subtle)",
                          color: customerLoaded ? "var(--slate-900)" : "var(--text-primary)",
                          paddingRight: customerLoaded ? "2.2rem" : "0.9rem"
                        }}
                      />
                      {customerLoaded && (
                        <Lock size={15} color="var(--slate-400)" style={{ position: "absolute", right: "0.75rem", top: "50%", transform: "translateY(-50%)" }} />
                      )}
                    </div>
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label className="form-label" style={{ fontSize: "0.8rem", fontWeight: 600, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                      <span>Branch IFSC Code</span>
                      {customerLoaded && (
                        <span style={{ fontSize: "0.7rem", color: "var(--primary-700)", fontWeight: 700, display: "flex", alignItems: "center", gap: "0.2rem" }}>
                          <Lock size={11} /> Auto-Filled
                        </span>
                      )}
                    </label>
                    <div style={{ position: "relative" }}>
                      <input
                        type="text"
                        className="form-input"
                        placeholder="Enter Branch IFSC Code"
                        value={ifscCode}
                        onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                        readOnly={customerLoaded}
                        style={{
                          fontFamily: "var(--font-mono)",
                          fontWeight: customerLoaded ? 700 : 500,
                          backgroundColor: customerLoaded ? "var(--slate-50)" : "#ffffff",
                          borderColor: customerLoaded ? "var(--slate-300)" : "var(--border-subtle)",
                          color: customerLoaded ? "var(--slate-900)" : "var(--text-primary)",
                          paddingRight: customerLoaded ? "2.2rem" : "0.9rem"
                        }}
                      />
                      {customerLoaded && (
                        <Lock size={15} color="var(--slate-400)" style={{ position: "absolute", right: "0.75rem", top: "50%", transform: "translateY(-50%)" }} />
                      )}
                    </div>
                  </div>

                  {!customerLoaded && (
                    <button
                      type="button"
                      onClick={handleCustomerLookup}
                      className="btn btn-primary"
                      disabled={customerLookupLoading || !accountNumber.trim() || !ifscCode.trim()}
                      style={{ height: 40, padding: "0 1.25rem", whiteSpace: "nowrap" }}
                    >
                      {customerLookupLoading ? (
                        <>Searching Database...</>
                      ) : (
                        <><Search size={15} /> Fetch Customer Data</>
                      )}
                    </button>
                  )}
                </div>

                {/* Lookup Success Banner */}
                {customerLookupSuccess && (
                  <div style={{
                    marginTop: "1rem",
                    padding: "0.75rem 1rem",
                    background: "var(--emerald-50)",
                    border: "1px solid var(--emerald-200)",
                    borderRadius: "var(--radius-md)",
                    color: "var(--emerald-800)",
                    fontSize: "0.82rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem"
                  }}>
                    <CheckCircle2 size={16} color="var(--emerald-600)" />
                    <span>{customerLookupSuccess}</span>
                  </div>
                )}

                {/* Lookup Error Banner */}
                {customerLookupError && (
                  <div style={{
                    marginTop: "1rem",
                    padding: "0.75rem 1rem",
                    background: "var(--rose-50)",
                    border: "1px solid var(--rose-200)",
                    borderRadius: "var(--radius-md)",
                    color: "var(--rose-700)",
                    fontSize: "0.82rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem"
                  }}>
                    <AlertTriangle size={16} color="var(--rose-600)" />
                    <span>{customerLookupError}</span>
                  </div>
                )}
              </div>

              <form onSubmit={handleSaveStep1}>
                {/* Section A: Basic Demographics */}
                <div style={{ marginBottom: "2rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                    <h3 style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--primary-700)", textTransform: "uppercase", letterSpacing: "0.05em", margin: 0 }}>
                      Section A — Basic Demographics
                    </h3>
                    {customerLoaded ? (
                      <span style={{ fontSize: "0.74rem", background: "rgba(37,99,235,0.08)", color: "var(--primary-700)", padding: "0.2rem 0.55rem", borderRadius: 6, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                        <Lock size={12} /> Auto-Filled from Customer DB
                      </span>
                    ) : (
                      <span style={{ fontSize: "0.74rem", color: "var(--slate-400)", fontWeight: 500, display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                        <Lock size={12} /> Auto-filled upon fetch
                      </span>
                    )}
                  </div>

                  <div className="form-grid-4">
                    <div className="form-group">
                      <label className="form-label">Borrower Full Name</label>
                      <input
                        type="text"
                        className="form-input"
                        value={formData.full_name}
                        readOnly
                        style={readOnlyStyle}
                        placeholder={customerLoaded ? "" : "Auto-filled from database"}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Age (Years)</label>
                      <input
                        type="text"
                        className="form-input"
                        value={formData.age}
                        readOnly
                        style={readOnlyStyle}
                        placeholder={customerLoaded ? "" : "Auto-filled"}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Gender</label>
                      <select
                        className="form-select"
                        value={formData.gender}
                        disabled
                        style={readOnlyStyle}
                      >
                        <option value="">{customerLoaded ? "" : "Auto-filled"}</option>
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other / Prefer not to say">Other / Prefer not to say</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Marital Status</label>
                      <select
                        className="form-select"
                        value={formData.marital_status}
                        disabled
                        style={readOnlyStyle}
                      >
                        <option value="">{customerLoaded ? "" : "Auto-filled"}</option>
                        <option value="Single">Single</option>
                        <option value="Married">Married</option>
                        <option value="Divorced">Divorced</option>
                        <option value="Widowed">Widowed</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-grid-3">
                    <div className="form-group">
                      <label className="form-label">Employment Status &amp; Tenure</label>
                      <select
                        className="form-select"
                        value={formData.years_employed}
                        disabled
                        style={readOnlyStyle}
                      >
                        <option value="">{customerLoaded ? "" : "Auto-filled"}</option>
                        <option value=">=7">&gt;= 7 Years (Long-term permanent)</option>
                        <option value="4<=X<7">4 to 7 Years (Stable)</option>
                        <option value="1<=X<4">1 to 4 Years (Moderate)</option>
                        <option value="<1">&lt; 1 Year (Entry / Probation)</option>
                        <option value="unemployed">Unemployed</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Occupation / Title</label>
                      <input
                        type="text"
                        className="form-input"
                        value={formData.occupation}
                        readOnly
                        style={readOnlyStyle}
                        placeholder={customerLoaded ? "" : "Auto-filled from database"}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Housing Status</label>
                      <select
                        className="form-select"
                        value={formData.housing}
                        disabled
                        style={readOnlyStyle}
                      >
                        <option value="">{customerLoaded ? "" : "Auto-filled"}</option>
                        <option value="own">Own Property</option>
                        <option value="rent">Rented Accommodation</option>
                        <option value="for free">Free / Family Housing</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Section B: Financial & Income Information */}
                <div style={{ marginBottom: "2rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                    <h3 style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--primary-700)", textTransform: "uppercase", letterSpacing: "0.05em", margin: 0 }}>
                      Section B — Financial &amp; Income Information
                    </h3>
                    {customerLoaded ? (
                      <span style={{ fontSize: "0.74rem", background: "rgba(37,99,235,0.08)", color: "var(--primary-700)", padding: "0.2rem 0.55rem", borderRadius: 6, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                        <Lock size={12} /> Auto-Filled from Customer DB
                      </span>
                    ) : (
                      <span style={{ fontSize: "0.74rem", color: "var(--slate-400)", fontWeight: 500, display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                        <Lock size={12} /> Auto-filled upon fetch
                      </span>
                    )}
                  </div>

                  <div className="form-grid-3">
                    <div className="form-group">
                      <label className="form-label">Declared Monthly Income (₹)</label>
                      <input
                        type="text"
                        className="form-input"
                        value={formData.monthly_income ? `₹${Number(formData.monthly_income).toLocaleString("en-IN")}` : ""}
                        readOnly
                        style={readOnlyStyle}
                        placeholder={customerLoaded ? "" : "Auto-filled from database"}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Monthly Living Expenses (₹)</label>
                      <input
                        type="text"
                        className="form-input"
                        value={formData.monthly_expenses !== "" && formData.monthly_expenses !== null && formData.monthly_expenses !== undefined ? `₹${Number(formData.monthly_expenses).toLocaleString("en-IN")}` : ""}
                        readOnly
                        style={readOnlyStyle}
                        placeholder={customerLoaded ? "" : "Auto-filled from database"}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Existing Debt Obligations (₹/mo)</label>
                      <input
                        type="text"
                        className="form-input"
                        value={formData.existing_debts !== "" && formData.existing_debts !== null && formData.existing_debts !== undefined ? `₹${Number(formData.existing_debts).toLocaleString("en-IN")}` : ""}
                        readOnly
                        style={readOnlyStyle}
                        placeholder={customerLoaded ? "" : "Auto-filled from database"}
                      />
                    </div>
                  </div>
                </div>

                {/* Section C: Credit Repayment History & CIBIL Bureau Record */}
                <div style={{ marginBottom: "2rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                    <h3 style={{ fontSize: "0.95rem", fontWeight: 700, color: "var(--primary-700)", textTransform: "uppercase", letterSpacing: "0.05em", margin: 0 }}>
                      Section C — CIBIL Bureau Score &amp; Credit Track Record
                    </h3>
                    {customerLoaded ? (
                      <span style={{ fontSize: "0.74rem", background: "rgba(37,99,235,0.08)", color: "var(--primary-700)", padding: "0.2rem 0.55rem", borderRadius: 6, fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                        <Lock size={12} /> Verified Bureau Data
                      </span>
                    ) : (
                      <span style={{ fontSize: "0.74rem", color: "var(--slate-400)", fontWeight: 500, display: "inline-flex", alignItems: "center", gap: "0.3rem" }}>
                        <Lock size={12} /> Auto-filled upon fetch
                      </span>
                    )}
                  </div>

                  {/* CIBIL Score Highlight Card */}
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    background: (Number(formData.cibil_score) || 750) >= 750 ? "rgba(16, 185, 129, 0.07)" : (Number(formData.cibil_score) || 750) >= 650 ? "rgba(245, 158, 11, 0.07)" : "rgba(239, 68, 68, 0.07)",
                    border: `1.5px solid ${(Number(formData.cibil_score) || 750) >= 750 ? "var(--emerald-400)" : (Number(formData.cibil_score) || 750) >= 650 ? "var(--amber-400)" : "var(--rose-400)"}`,
                    borderRadius: "var(--radius-lg)",
                    padding: "1.1rem 1.4rem",
                    marginBottom: "1.25rem",
                    boxShadow: "0 2px 8px rgba(0,0,0,0.02)"
                  }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "1.1rem" }}>
                      <div style={{
                        width: 52,
                        height: 52,
                        borderRadius: "50%",
                        background: (Number(formData.cibil_score) || 750) >= 750 ? "linear-gradient(135deg, #10b981, #059669)" : (Number(formData.cibil_score) || 750) >= 650 ? "linear-gradient(135deg, #f59e0b, #d97706)" : "linear-gradient(135deg, #ef4444, #dc2626)",
                        color: "#ffffff",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        justifyContent: "center",
                        fontWeight: 900,
                        fontSize: "1.15rem",
                        boxShadow: "0 4px 10px rgba(0,0,0,0.12)"
                      }}>
                        {formData.cibil_score || 750}
                      </div>
                      <div>
                        <div style={{ fontWeight: 800, fontSize: "1.05rem", color: "var(--slate-900)" }}>
                          Verified CIBIL Bureau Credit Score: <span style={{ color: (Number(formData.cibil_score) || 750) >= 750 ? "var(--emerald-700)" : (Number(formData.cibil_score) || 750) >= 650 ? "var(--amber-700)" : "var(--rose-700)" }}>{formData.cibil_score || 750} / 900</span>
                        </div>
                        <div style={{ fontSize: "0.83rem", color: "var(--slate-600)", marginTop: "0.15rem" }}>
                          Bureau Tier: <strong>{(Number(formData.cibil_score) || 750) >= 750 ? "Prime Low-Risk Tier (750 - 900)" : (Number(formData.cibil_score) || 750) >= 650 ? "Near-Prime Moderate Tier (650 - 749)" : "Subprime High-Risk Tier (< 650)"}</strong> • Direct TransUnion/CIBIL API Link
                        </div>
                      </div>
                    </div>
                    <span style={{
                      fontSize: "0.76rem",
                      fontWeight: 800,
                      padding: "0.4rem 0.85rem",
                      borderRadius: 20,
                      background: (Number(formData.cibil_score) || 750) >= 750 ? "rgba(16, 185, 129, 0.15)" : (Number(formData.cibil_score) || 750) >= 650 ? "rgba(245, 158, 11, 0.15)" : "rgba(239, 68, 68, 0.15)",
                      color: (Number(formData.cibil_score) || 750) >= 750 ? "var(--emerald-800)" : (Number(formData.cibil_score) || 750) >= 650 ? "var(--amber-800)" : "var(--rose-800)",
                      letterSpacing: "0.03em"
                    }}>
                      {(Number(formData.cibil_score) || 750) >= 750 ? "EXCELLENT CREDIT STANDING" : (Number(formData.cibil_score) || 750) >= 650 ? "MODERATE CREDIT STANDING" : "HIGH RISK / PAST DELINQUENCY"}
                    </span>
                  </div>

                  <div className="form-grid-3">
                    <div className="form-group">
                      <label className="form-label">Primary Account Liquidity</label>
                      <select
                        className="form-select"
                        value={formData.checking_status}
                        disabled
                        style={readOnlyStyle}
                      >
                        <option value="">{customerLoaded ? "" : "Auto-filled"}</option>
                        <option value=">=200">&gt;= ₹20,000 (Healthy Positive)</option>
                        <option value="0<=X<200">₹1 to ₹20,000 (Moderate Balance)</option>
                        <option value="<0">&lt; ₹0 (Overdrawn / Low)</option>
                        <option value="no checking">Standard Savings Account</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Liquid Savings &amp; Fixed Deposits</label>
                      <select
                        className="form-select"
                        value={formData.savings_status}
                        disabled
                        style={readOnlyStyle}
                      >
                        <option value="">{customerLoaded ? "" : "Auto-filled"}</option>
                        <option value=">=1000">&gt;= ₹1,00,000 (High Savings)</option>
                        <option value="500<=X<1000">₹50,000 to ₹1,00,000 (Substantial)</option>
                        <option value="100<=X<500">₹10,000 to ₹50,000 (Modest)</option>
                        <option value="<100">&lt; ₹10,000 (Minimal Savings)</option>
                        <option value="no known savings">No Known Savings</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">Historical Repayment Record</label>
                      <select
                        className="form-select"
                        value={formData.credit_history}
                        disabled
                        style={readOnlyStyle}
                      >
                        <option value="">{customerLoaded ? "" : "Auto-filled"}</option>
                        <option value="all paid">All previous credits paid back duly</option>
                        <option value="existing paid">Existing credits paid back duly till now</option>
                        <option value="delayed previously">Delay in paying off in the past</option>
                        <option value="critical/other existing credit">Critical account / other credits existing</option>
                        <option value="no credits/all paid">No credits taken / all paid</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Section D: Current Loan Request (Manual Loan Officer Input) */}
                <div style={{
                  background: "#ffffff",
                  padding: "1.35rem 1.5rem",
                  borderRadius: "var(--radius-lg)",
                  border: "1.5px solid var(--primary-300)",
                  boxShadow: "0 4px 14px -2px rgba(37, 99, 235, 0.08)",
                  marginBottom: "2rem"
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", flexWrap: "wrap", gap: "0.5rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                      <h3 style={{ fontSize: "0.95rem", fontWeight: 800, color: "var(--primary-800)", textTransform: "uppercase", letterSpacing: "0.05em", margin: 0 }}>
                        Section D — Current Loan Request
                      </h3>
                      <span style={{
                        fontSize: "0.72rem",
                        background: "var(--primary-100)",
                        color: "var(--primary-800)",
                        padding: "0.15rem 0.55rem",
                        borderRadius: 6,
                        fontWeight: 700,
                        display: "inline-flex",
                        alignItems: "center",
                        gap: "0.25rem"
                      }}>
                        <Edit3 size={12} /> Manual Entry
                      </span>
                    </div>
                    <span style={{ fontSize: "0.75rem", color: "var(--text-muted)", fontWeight: 500 }}>
                      Enter the specific terms requested for this loan application.
                    </span>
                  </div>

                  <div className="form-grid-3">
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontWeight: 700 }}>Requested Loan Amount (₹) *</label>
                      <input
                        ref={requestedAmountInputRef}
                        type="number"
                        className="form-input"
                        value={formData.requested_amount}
                        onChange={(e) => updateField("requested_amount", e.target.value)}
                        placeholder="Enter loan amount (e.g. 500000)"
                        required
                        style={{ borderColor: "var(--primary-300)", fontWeight: 600 }}
                      />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontWeight: 700 }}>Loan Duration (Months) *</label>
                      <input
                        type="number"
                        className="form-input"
                        value={formData.loan_duration}
                        onChange={(e) => updateField("loan_duration", e.target.value)}
                        placeholder="Enter duration in months (e.g. 24)"
                        min={4}
                        max={72}
                        required
                        style={{ borderColor: "var(--primary-300)", fontWeight: 600 }}
                      />
                    </div>
                    <div className="form-group" style={{ marginBottom: 0 }}>
                      <label className="form-label" style={{ fontWeight: 700 }}>Loan Purpose *</label>
                      <select
                        className="form-select"
                        value={formData.purpose}
                        onChange={(e) => updateField("purpose", e.target.value)}
                        required
                        style={{ borderColor: "var(--primary-300)", fontWeight: 600 }}
                      >
                        <option value="">-- Select loan purpose --</option>
                        <option value="home">Home Purchase / Construction</option>
                        <option value="auto">Automobile / Vehicle Financing</option>
                        <option value="personal">Personal / Emergency Financing</option>
                        <option value="business">Commercial / Working Capital</option>
                        <option value="education">Higher Education Funding</option>
                        <option value="new car">New Automobile</option>
                        <option value="repairs">Property Renovation</option>
                        <option value="other">General Financial Purpose</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div style={{ display: "flex", justifyContent: "flex-end", gap: "1rem", borderTop: "1px solid var(--border-subtle)", paddingTop: "1.25rem" }}>
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={loading}
                  >
                    {loading ? "Saving Borrower Data..." : "Save & Proceed to AI Risk Assessment"} <ArrowRight size={16} />
                  </button>
                </div>
              </form>
            </div>
          );
        })()}

        {/* =======================================================
            STEP 2: CREDIT RISK ASSESSMENT, DECISION FACTORS & SCENARIOS
        ======================================================= */}
        {currentStep === 2 && (
          <div className="finexa-card animate-fade-in">
            {/* Top Page Header */}
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", borderBottom: "1px solid var(--border-subtle)", paddingBottom: "1rem" }}>
              <div>
                <h2 style={{ fontSize: "1.25rem", fontWeight: 800 }}>
                  Credit Risk Assessment
                </h2>
                <p style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
                  Comprehensive credit scoring, decision factor breakdown, profile consistency screen, and scenario simulations.
                </p>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <button
                  type="button"
                  onClick={() => handleRunPredictionStep2()}
                  className="btn btn-secondary btn-sm"
                  style={{ padding: "0.25rem 0.6rem", fontSize: "0.76rem", display: "inline-flex", alignItems: "center", gap: "0.3rem" }}
                  title="Re-run credit risk assessment on latest borrower data"
                  disabled={loading}
                >
                  <RefreshCw size={12} className={loading ? "animate-spin" : ""} /> Re-run Assessment
                </button>
                <span className="mono-tag" style={{ background: "var(--primary-50)", color: "var(--primary-700)", padding: "0.25rem 0.6rem", borderRadius: 6 }}>
                  {applicationId}
                </span>
              </div>
            </div>

            {/* SECTION 1: Credit Risk Score & Scoring Engine Deck */}
            {predictionData ? (
              <div style={{ maxWidth: 880, margin: "0 auto 2.5rem" }}>
                <div style={{
                  background: "var(--slate-50)",
                  padding: "2.25rem 2rem",
                  borderRadius: "var(--radius-xl)",
                  border: "1px solid var(--slate-200)",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
                  display: "grid",
                  gridTemplateColumns: "1fr 1fr",
                  gap: "2.5rem",
                  alignItems: "center"
                }}>
                  {/* LEFT SIDE: Circular Risk Index Gauge */}
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
                    <ScoreGauge score={predictionData.risk_score} category={predictionData.risk_category} />
                  </div>

                  {/* RIGHT SIDE: Unified Scoring Deck */}
                  <div style={{
                    padding: "1.6rem 1.75rem",
                    background: "#ffffff",
                    borderRadius: "var(--radius-lg)",
                    border: "1px solid var(--border-subtle)",
                    boxShadow: "0 2px 6px rgba(0,0,0,0.03)",
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "center"
                  }}>
                    <div style={{ marginBottom: "1.25rem" }}>
                      <h4 style={{ fontSize: "0.94rem", fontWeight: 800, color: "var(--slate-900)", margin: "0 0 0.4rem 0" }}>
                        Scoring Engine: Finexa Credit Risk Model
                      </h4>
                      <p style={{
                        fontSize: "0.86rem",
                        color: "var(--slate-700)",
                        lineHeight: 1.5,
                        margin: 0
                      }}>
                        The borrower has been assigned a risk score of <strong style={{ color: "var(--slate-900)" }}>{predictionData.risk_score}/100</strong> placing them in the <strong style={{ color: predictionData.risk_score <= 35 ? "var(--emerald-700)" : predictionData.risk_score <= 65 ? "var(--amber-700)" : "var(--rose-700)" }}>{predictionData.risk_category}</strong> tier.
                      </p>
                    </div>
                    <div style={{ borderTop: "1px solid var(--border-subtle)", paddingTop: "1.1rem" }}>
                      <h4 style={{ fontSize: "0.92rem", fontWeight: 800, color: "var(--slate-900)", margin: "0 0 0.35rem 0" }}>
                        Lending Officer Note:
                      </h4>
                      <p style={{
                        fontSize: "0.86rem",
                        color: "var(--slate-700)",
                        lineHeight: 1.55,
                        margin: 0
                      }}>
                        Risk scores reflect historical repayment patterns and debt capacity. The lending officer retains full discretionary authority to review mitigating circumstances.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div style={{ padding: "3rem", textAlign: "center" }}>
                <RefreshCw size={32} className="animate-spin" style={{ margin: "0 auto 1rem" }} />
                <p>Evaluating borrower credit risk score...</p>
              </div>
            )}

            {/* SECTION 2: Key Decision Factors (Strengths & Risk Drivers) */}
            <div style={{ marginTop: "2.5rem", marginBottom: "2.5rem", borderTop: "1px solid var(--border-subtle)", paddingTop: "2rem" }}>
              <div style={{ marginBottom: "1.5rem" }}>
                <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "var(--slate-900)", margin: 0 }}>
                  Key Decision Factors (Strengths &amp; Risk Drivers)
                </h3>
                <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginTop: "0.2rem" }}>
                  Transparent breakdown of positive strengths and risk flags impacting this application.
                </p>
              </div>

              {shapData ? (
                <ShapChart shapData={shapData} />
              ) : (
                <div style={{ padding: "3rem", textAlign: "center", background: "var(--slate-50)", borderRadius: "var(--radius-lg)", border: "1px dashed var(--slate-300)" }}>
                  <RefreshCw size={28} className="animate-spin" style={{ margin: "0 auto 0.75rem", color: "var(--primary-600)" }} />
                  <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>Calculating feature attribution &amp; decision factors...</p>
                </div>
              )}
            </div>

            {/* SECTION 3: Application Consistency & Red Flag Screen */}
            <div style={{ marginTop: "2.5rem", marginBottom: "2.5rem", borderTop: "1px solid var(--border-subtle)", paddingTop: "2rem" }}>
              <div style={{ marginBottom: "1.5rem" }}>
                <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "var(--slate-900)", margin: 0 }}>
                  Application Consistency
                </h3>
                <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginTop: "0.2rem" }}>
                  Screening for unusual profile combinations or documentation variances against bank standards.
                </p>
              </div>

              {anomalyData ? (() => {
                const isOutlier = Boolean(anomalyData.is_anomaly || anomalyData.anomaly_index > 65);
                const isModerate = !isOutlier && Boolean(anomalyData.anomaly_index > 35);

                let flagList = [];
                if (Array.isArray(anomalyData.deviating_dimensions) && anomalyData.deviating_dimensions.length > 0) {
                  flagList = anomalyData.deviating_dimensions;
                } else if (Array.isArray(anomalyData.outlier_flags) && anomalyData.outlier_flags.length > 0) {
                  flagList = anomalyData.outlier_flags;
                }

                return (
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1.25fr", gap: "1.75rem", alignItems: "stretch" }}>
                    {/* Left Panel: Anomaly Score Gauge */}
                    <div style={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      alignItems: "center",
                      background: "var(--slate-50)",
                      padding: "2rem 1.4rem",
                      borderRadius: "var(--radius-xl)",
                      border: "1px solid var(--slate-200)",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.03)",
                      height: "100%"
                    }}>
                      <div style={{ width: "100%", display: "flex", flexDirection: "column", alignItems: "center" }}>
                        <div style={{ textAlign: "center", marginBottom: "1rem" }}>
                          <span style={{ fontSize: "0.72rem", color: "var(--primary-600)", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", display: "block", marginBottom: "0.25rem" }}>
                            Application Consistency Screen
                          </span>
                          <h3 style={{ fontSize: "1.2rem", fontWeight: 800, color: "var(--slate-900)", margin: 0 }}>
                            Profile Variance Score
                          </h3>
                        </div>

                        <div style={{ margin: "0.5rem 0" }}>
                          <AnomalyGauge 
                            score={anomalyData.anomaly_index} 
                            status={anomalyData.status} 
                            size={205} 
                          />
                        </div>
                      </div>
                    </div>

                    {/* Right Panel: Underwriting Actions & AI Insights */}
                    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
                      <div style={{
                        height: "100%",
                        display: "flex",
                        flexDirection: "column",
                        padding: "1.4rem",
                        background: "linear-gradient(135deg, rgba(239, 246, 255, 0.7) 0%, #ffffff 100%)",
                        borderRadius: "var(--radius-xl)",
                        border: "1.5px solid #bfdbfe",
                        boxShadow: "0 4px 12px -2px rgba(37, 99, 235, 0.08)"
                      }}>
                        <div>
                          {/* Header & Status Badge */}
                          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "0.9rem", flexWrap: "wrap", gap: "0.5rem" }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                              <div style={{ width: 28, height: 28, borderRadius: 6, background: "var(--primary-100)", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--primary-700)" }}>
                                <Sparkles size={16} />
                              </div>
                              <div>
                                <h4 style={{ fontSize: "0.95rem", fontWeight: 800, color: "var(--slate-900)", margin: 0 }}>
                                  Underwriting Review &amp; Next Steps
                                </h4>
                                <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                                  Automated Application Review Guidance
                                </span>
                              </div>
                            </div>
                            <span className={`badge ${isOutlier ? "badge-rose" : isModerate ? "badge-amber" : "badge-emerald"}`} style={{ fontSize: "0.75rem", padding: "0.25rem 0.65rem", fontWeight: 700 }}>
                              {isOutlier ? "⚠ REVIEW REQUIRED" : isModerate ? "⚡ MODERATE PROFILE" : "✓ STANDARD PROFILE"}
                            </span>
                          </div>

                          {/* Recommended Next Steps Card */}
                          <div style={{
                            background: "#ffffff",
                            border: "1px solid #e2e8f0",
                            borderRadius: "var(--radius-md)",
                            padding: "0.95rem 1.15rem",
                            marginBottom: flagList.length > 0 ? "0.85rem" : 0,
                            boxShadow: "0 1px 3px rgba(0,0,0,0.02)"
                          }}>
                            <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", marginBottom: "0.65rem", color: "var(--slate-900)", fontWeight: 800, fontSize: "0.85rem" }}>
                              <ShieldCheck size={16} color="var(--primary-600)" />
                              <span>Recommended Next Steps for Loan Officer</span>
                            </div>
                            <div style={{ display: "flex", flexDirection: "column", gap: "0.55rem" }}>
                              <div style={{ display: "flex", alignItems: "flex-start", gap: "0.6rem" }}>
                                <span style={{ fontSize: "1.05rem", lineHeight: 1.2, flexShrink: 0 }}>📄</span>
                                <div style={{ fontSize: "0.80rem", color: "var(--slate-700)", lineHeight: 1.45 }}>
                                  <strong style={{ color: "var(--slate-900)" }}>Manual Document Review:</strong> Cross-verify borrower income proofs, bank statements, and collateral validity for flagged attribute discrepancies.
                                </div>
                              </div>
                              <div style={{ display: "flex", alignItems: "flex-start", gap: "0.6rem" }}>
                                <span style={{ fontSize: "1.05rem", lineHeight: 1.2, flexShrink: 0 }}>⚖️</span>
                                <div style={{ fontSize: "0.80rem", color: "var(--slate-700)", lineHeight: 1.45 }}>
                                  <strong style={{ color: "var(--slate-900)" }}>Responsible Lending Check:</strong> Proceed to audit fairness across customer demographics, portfolio calibration, and stability.
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Flagged Attribute Discrepancies Box */}
                          {flagList.length > 0 && (
                            <div style={{
                              background: "#ffffff",
                              border: "1px solid #fed7aa",
                              borderRadius: "var(--radius-md)",
                              padding: "0.85rem 1rem",
                              boxShadow: "0 1px 3px rgba(0,0,0,0.02)"
                            }}>
                              <div style={{ display: "flex", alignItems: "center", gap: "0.45rem", marginBottom: "0.45rem" }}>
                                <AlertTriangle size={15} color="#ea580c" />
                                <span style={{ fontSize: "0.76rem", color: "#9a3412", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.03em" }}>
                                  Key Flagged Discrepancies ({flagList.length})
                                </span>
                              </div>
                              <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem" }}>
                                {flagList.map((item, i) => (
                                  <div key={i} style={{ fontSize: "0.78rem", color: "var(--slate-700)", display: "flex", alignItems: "flex-start", gap: "0.45rem", lineHeight: 1.4 }}>
                                    <span style={{ color: "#ea580c", fontWeight: 800, marginTop: "-0.1rem" }}>•</span>
                                    <div>
                                      {typeof item === "string" ? (
                                        item
                                      ) : (
                                        <>
                                          <strong style={{ color: "var(--slate-900)" }}>{item.dimension}:</strong> {item.observation}
                                        </>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })() : (
                <div style={{ padding: "3rem", textAlign: "center", background: "var(--slate-50)", borderRadius: "var(--radius-lg)", border: "1px dashed var(--slate-300)" }}>
                  <RefreshCw size={28} className="animate-spin" style={{ margin: "0 auto 0.75rem", color: "var(--primary-600)" }} />
                  <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>Running application consistency screen...</p>
                </div>
              )}
            </div>

            {/* SECTION 4: Future-Risk Scenario Simulator */}
            <div style={{ marginTop: "2.5rem", marginBottom: "2rem", borderTop: "1px solid var(--border-subtle)", paddingTop: "2rem" }}>
              <div style={{ marginBottom: "1.5rem" }}>
                <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "var(--slate-900)", margin: 0 }}>
                  Future-Risk Scenario Simulator
                </h3>
                <p style={{ fontSize: "0.82rem", color: "var(--text-muted)", marginTop: "0.2rem" }}>
                  Simulate how adjusting loan terms (principal, tenure) improves affordability and reduces repayment risk.
                </p>
              </div>

              {/* Top Overview: Future Risk Overview Card */}
              {futureRiskOverview && (
                <div style={{
                  background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)",
                  color: "#ffffff",
                  padding: "1.5rem 1.75rem",
                  borderRadius: "var(--radius-lg)",
                  marginBottom: "2rem"
                }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem", flexWrap: "wrap", gap: "1rem" }}>
                    <div>
                      <span style={{ fontSize: "0.72rem", textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--primary-300)", fontWeight: 700 }}>
                        Simulated Repayment Risk Overview
                      </span>
                      <h3 style={{ fontSize: "1.3rem", fontWeight: 800, color: "#ffffff", margin: "0.2rem 0 0 0" }}>
                        Projected Repayment Risk: <span style={{ color: futureRiskOverview.badge_color === "emerald" ? "#34d399" : futureRiskOverview.badge_color === "rose" ? "#fb7185" : "#fbbf24" }}>{futureRiskOverview.future_risk_level}</span>
                      </h3>
                    </div>
                    <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
                      <div style={{ textAlign: "right" }}>
                        <div style={{ fontSize: "1.8rem", fontWeight: 800, fontFamily: "var(--font-mono)", color: "#ffffff" }}>
                          {futureRiskOverview.future_risk_score}/100
                        </div>
                        <span style={{ fontSize: "0.72rem", color: "var(--slate-300)" }}>
                          Default Probability: {futureRiskOverview.risk_probability}%
                        </span>
                      </div>
                    </div>
                  </div>

                  <p style={{ fontSize: "0.85rem", color: "var(--slate-200)", lineHeight: 1.5, margin: "0 0 1.25rem 0" }}>
                    {futureRiskOverview.short_explanation}
                  </p>

                  {/* Key Factors Considered Overview Chips */}
                  <div>
                    <span style={{ fontSize: "0.72rem", color: "var(--slate-400)", fontWeight: 700, textTransform: "uppercase", display: "block", marginBottom: "0.5rem" }}>
                      Key Financial Parameters Simulated:
                    </span>
                    <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0.5rem" }}>
                      {(futureRiskOverview.key_factors_considered || []).map((kf, i) => (
                        <div key={i} style={{ background: "rgba(255,255,255,0.08)", padding: "0.5rem 0.75rem", borderRadius: 6, fontSize: "0.75rem" }}>
                          <span style={{ color: "var(--slate-300)", display: "block", fontSize: "0.68rem" }}>{kf.factor}</span>
                          <strong style={{ color: "#ffffff" }}>{kf.value}</strong>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Scenario Comparative Analysis Section */}
              {scenarioComparison && scenarioComparison.length > 0 && (
                <div style={{ marginBottom: "2rem" }}>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "1rem" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <Sliders size={18} color="var(--primary-600)" />
                      <h3 style={{ fontSize: "1.05rem", fontWeight: 800, color: "var(--slate-900)", margin: 0 }}>
                        Restructuring Options: How Modified Terms Impact Risk
                      </h3>
                    </div>
                    <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>
                      Standard Restructuring Scenarios
                    </span>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))", gap: "1rem" }}>
                    {scenarioComparison.map((sc) => {
                      const isBase = sc.id === "current";
                      const isBetter = sc.delta_points < 0;
                      const isWorse = sc.delta_points > 0;
                      
                      return (
                        <div
                          key={sc.id}
                          style={{
                            background: isBase ? "var(--slate-50)" : isBetter ? "var(--emerald-50)" : isWorse ? "var(--rose-50)" : "#ffffff",
                            border: `1.5px solid ${isBase ? "var(--slate-300)" : isBetter ? "var(--emerald-300)" : isWorse ? "var(--rose-300)" : "var(--border-subtle)"}`,
                            borderRadius: "var(--radius-lg)",
                            padding: "1.25rem",
                            display: "flex",
                            flexDirection: "column",
                            justifyContent: "space-between"
                          }}
                        >
                          <div>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "0.5rem" }}>
                              <strong style={{ fontSize: "0.88rem", color: "var(--slate-900)" }}>{sc.name}</strong>
                              <span className={`badge ${sc.badge_color ? `badge-${sc.badge_color}` : "badge-neutral"}`} style={{ fontSize: "0.68rem" }}>
                                {sc.future_risk_level}
                              </span>
                            </div>

                            <div style={{ fontSize: "0.78rem", color: "var(--slate-600)", marginBottom: "0.75rem" }}>
                              {sc.condition}
                            </div>

                            <div style={{ display: "flex", alignItems: "baseline", gap: "0.5rem", marginBottom: "0.5rem" }}>
                              <span style={{ fontSize: "1.5rem", fontWeight: 800, fontFamily: "var(--font-mono)", color: isBetter ? "#059669" : isWorse ? "#e11d48" : "var(--slate-900)" }}>
                                {sc.future_risk_score}
                              </span>
                              <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>/ 100</span>
                              {!isBase && (
                                <span style={{ fontSize: "0.78rem", fontWeight: 700, color: isBetter ? "#059669" : "#e11d48", marginLeft: "auto" }}>
                                  {sc.delta_points > 0 ? `+${sc.delta_points}` : sc.delta_points} pts
                                </span>
                              )}
                            </div>

                            <p style={{ fontSize: "0.75rem", color: "var(--slate-600)", lineHeight: 1.35, margin: 0 }}>
                              {sc.summary}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Interactive Custom Scenario Simulation */}
              <div style={{ display: "grid", gridTemplateColumns: "1.2fr 1fr", gap: "2rem" }}>
                {/* Sliders & Inputs */}
                <div style={{ background: "var(--slate-50)", padding: "1.5rem", borderRadius: "var(--radius-lg)", border: "1px solid var(--slate-200)" }}>
                  <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1.25rem" }}>
                    Adjust Loan Terms to Optimize Deal
                  </h3>

                  <div className="form-group">
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                      <label className="form-label">Monthly Declared Income</label>
                      <strong>₹{Number(scenarioForm.monthly_income).toLocaleString()}</strong>
                    </div>
                    <input
                      type="range"
                      min={10000}
                      max={Math.max(500000, Math.round(Number(formData.monthly_income || scenarioForm.monthly_income || 95000) * 2))}
                      step={5000}
                      value={scenarioForm.monthly_income}
                      onChange={(e) => handleScenarioFieldChange("monthly_income", Number(e.target.value))}
                      style={{ width: "100%", accentColor: "var(--primary-600)" }}
                    />
                  </div>

                  <div className="form-group">
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                      <label className="form-label">Requested Loan Amount</label>
                      <strong>₹{Number(scenarioForm.requested_amount).toLocaleString()}</strong>
                    </div>
                    <input
                      type="range"
                      min={10000}
                      max={Math.max(1000000, Math.round(Number(formData.requested_amount || scenarioForm.requested_amount || 200000) * 2))}
                      step={5000}
                      value={scenarioForm.requested_amount}
                      onChange={(e) => handleScenarioFieldChange("requested_amount", Number(e.target.value))}
                      style={{ width: "100%", accentColor: "var(--primary-600)" }}
                    />
                  </div>

                  <div className="form-group">
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: "0.85rem" }}>
                      <label className="form-label">Loan Duration (Tenure)</label>
                      <strong>{scenarioForm.loan_duration} Months</strong>
                    </div>
                    <input
                      type="range"
                      min={6}
                      max={72}
                      step={6}
                      value={scenarioForm.loan_duration}
                      onChange={(e) => handleScenarioFieldChange("loan_duration", Number(e.target.value))}
                      style={{ width: "100%", accentColor: "var(--primary-600)" }}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label">Checking Account Balance</label>
                    <select
                      className="form-select"
                      value={scenarioForm.checking_status}
                      onChange={(e) => handleScenarioFieldChange("checking_status", e.target.value)}
                    >
                      <option value=">=200">&gt;= ₹20,000 (Healthy Positive)</option>
                      <option value="0<=X<200">₹1 to ₹20,000 (Moderate Balance)</option>
                      <option value="<0">&lt; ₹0 (Overdrawn / Negative)</option>
                      <option value="no checking">No Checking Account</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">Savings Account Balance</label>
                    <select
                      className="form-select"
                      value={scenarioForm.savings_status}
                      onChange={(e) => handleScenarioFieldChange("savings_status", e.target.value)}
                    >
                      <option value=">=1000">&gt;= ₹1,00,000 (High Savings)</option>
                      <option value="500<=X<1000">₹50,000 to ₹1,00,000 (Substantial)</option>
                      <option value="100<=X<500">₹10,000 to ₹50,000 (Modest)</option>
                      <option value="<100">&lt; ₹10,000 (Minimal Savings)</option>
                      <option value="no known savings">No Known Savings</option>
                    </select>
                  </div>

                  <button
                    onClick={() => handleRunScenarioStep6()}
                    className="btn btn-primary"
                    disabled={scenarioLoading}
                    style={{ width: "100%", marginTop: "0.5rem", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.45rem" }}
                  >
                    <Sliders size={16} className={scenarioLoading ? "animate-spin" : ""} />
                    {scenarioLoading ? "Evaluating Scenario..." : "Run What-If Simulation"}
                  </button>
                </div>

                {/* Dynamic Custom Scenario Result */}
                <div>
                  <h3 style={{ fontSize: "1rem", fontWeight: 700, marginBottom: "1.25rem" }}>
                    Simulation Outcome &amp; Risk Delta
                  </h3>

                  {scenarioResult ? (
                    <div style={{
                      padding: "1.5rem",
                      background: "#ffffff",
                      border: "1px solid var(--border-subtle)",
                      borderRadius: "var(--radius-lg)",
                      boxShadow: "var(--shadow-sm)"
                    }}>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center", gap: "1rem", marginBottom: "1.5rem", textAlign: "center" }}>
                        <div style={{ padding: "1rem", background: "var(--slate-50)", borderRadius: "var(--radius-md)" }}>
                          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Original Score</span>
                          <div style={{ fontSize: "1.8rem", fontWeight: 800, color: "var(--slate-900)", fontFamily: "var(--font-mono)" }}>
                            {scenarioResult.original_score}
                          </div>
                          <span className="badge badge-neutral" style={{ fontSize: "0.7rem" }}>
                            {scenarioResult.original_prediction?.risk_category}
                          </span>
                        </div>

                        <div style={{ fontSize: "1.5rem", color: "var(--slate-400)" }}>
                          →
                        </div>

                        <div style={{ padding: "1rem", background: scenarioResult.delta_points <= 0 ? "var(--emerald-50)" : "var(--rose-50)", borderRadius: "var(--radius-md)" }}>
                          <span style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Scenario Score</span>
                          <div style={{ fontSize: "1.8rem", fontWeight: 800, color: scenarioResult.delta_points <= 0 ? "#059669" : "#e11d48", fontFamily: "var(--font-mono)" }}>
                            {scenarioResult.scenario_score}
                          </div>
                          <span className={`badge ${scenarioResult.delta_points <= 0 ? "badge-emerald" : "badge-rose"}`} style={{ fontSize: "0.7rem" }}>
                            {scenarioResult.scenario_prediction?.risk_category}
                          </span>
                        </div>
                      </div>

                      {/* Delta Badge */}
                      <div style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        padding: "0.75rem 1rem",
                        background: scenarioResult.delta_points <= 0 ? "var(--emerald-50)" : "var(--rose-50)",
                        borderRadius: "var(--radius-md)",
                        marginBottom: "1rem"
                      }}>
                        <span style={{ fontWeight: 700, fontSize: "0.9rem", color: scenarioResult.delta_points <= 0 ? "#059669" : "#e11d48" }}>
                          Score Delta: {scenarioResult.delta_points > 0 ? `+${scenarioResult.delta_points}` : scenarioResult.delta_points} points
                        </span>
                        <span className={`badge ${scenarioResult.delta_points <= 0 ? "badge-emerald" : "badge-rose"}`}>
                          {scenarioResult.effect}
                        </span>
                      </div>
                    </div>
                  ) : (
                    <div style={{ padding: "3rem 1.5rem", textAlign: "center", background: "var(--slate-50)", borderRadius: "var(--radius-lg)", border: "1px dashed var(--slate-300)" }}>
                      <Sliders size={32} color="var(--slate-400)" style={{ margin: "0 auto 0.75rem" }} />
                      <p style={{ fontSize: "0.85rem", color: "var(--text-muted)" }}>
                        Adjust loan parameters on the left and click <strong>Run What-If Simulation</strong> to evaluate real-time score shifts.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Navigation to Final Sanction Decision */}
            <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid var(--border-subtle)", paddingTop: "1.5rem", marginTop: "1.5rem" }}>
              <button onClick={() => setCurrentStep(1)} className="btn btn-secondary">
                <ArrowLeft size={16} /> Back to Borrower Intake
              </button>
              <button
                onClick={() => {
                  advanceStep(7);
                }}
                className="btn btn-primary"
              >
                Continue to Final Sanction Decision <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* =======================================================
            STEP 3: FINAL ASSESSMENT & FINANCIAL OFFICER DECISION
        ======================================================= */}
        {currentStep === 7 && (
          <div className="finexa-card animate-fade-in">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem", borderBottom: "1px solid var(--border-subtle)", paddingBottom: "1rem" }}>
              <div>
                <h2 style={{ fontSize: "1.25rem", fontWeight: 800 }}>
                  Step 3: Final Assessment &amp; Loan Sanction Decision
                </h2>
                <p style={{ fontSize: "0.82rem", color: "var(--text-muted)" }}>
                  Consolidated credit risk scorecard, AI recommended limit, and official loan officer sign-off.
                </p>
              </div>
              <span className="mono-tag" style={{ background: "var(--primary-50)", color: "var(--primary-700)", padding: "0.25rem 0.6rem", borderRadius: 6 }}>
                {applicationId}
              </span>
            </div>

            {/* Consolidated Intelligence Summary */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem", marginBottom: "2rem" }}>
              <div style={{ padding: "1rem", background: "var(--slate-50)", borderRadius: "var(--radius-md)", border: "1px solid var(--slate-200)" }}>
                <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase" }}>
                  AI Credit Risk
                </span>
                <div style={{ fontSize: "1.4rem", fontWeight: 800, color: "var(--slate-900)", fontFamily: "var(--font-mono)", marginTop: "0.2rem" }}>
                  {predictionData?.risk_score !== undefined && predictionData?.risk_score !== null ? `${predictionData.risk_score}/100` : "Pending"}
                </div>
                <span className="badge badge-primary" style={{ fontSize: "0.68rem" }}>
                  {predictionData?.risk_category || "LOW RISK"}
                </span>
              </div>

              <div style={{ padding: "1rem", background: "var(--slate-50)", borderRadius: "var(--radius-md)", border: "1px solid var(--slate-200)" }}>
                <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase" }}>
                  Requested Loan
                </span>
                <div style={{ fontSize: "1.25rem", fontWeight: 800, color: "var(--primary-700)", fontFamily: "var(--font-mono)", marginTop: "0.2rem" }}>
                  ₹{Number(formData.requested_amount || 0).toLocaleString()}
                </div>
                <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                  {formData.loan_duration} Months Tenure
                </span>
              </div>

              <div style={{ padding: "1rem", background: "var(--slate-50)", borderRadius: "var(--radius-md)", border: "1px solid var(--slate-200)" }}>
                <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontWeight: 700, textTransform: "uppercase" }}>
                  Consistency Screen
                </span>
                <div style={{ fontSize: "1.1rem", fontWeight: 800, color: anomalyData?.is_anomaly ? "#d97706" : "#059669", marginTop: "0.3rem" }}>
                  {anomalyData?.is_anomaly ? "Review Advised" : "Standard Profile"}
                </div>
                <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                  Variance: {anomalyData?.anomaly_index !== undefined ? `${anomalyData.anomaly_index}/100` : "—"}
                </span>
              </div>
            </div>

            {/* AI Recommended Loan Amount Section (Decision Support) */}
            <div style={{
              background: "linear-gradient(135deg, rgba(37,99,235,0.06) 0%, rgba(59,130,246,0.02) 100%)",
              border: "1.5px solid var(--primary-300)",
              borderRadius: "var(--radius-lg)",
              padding: "1.5rem",
              marginBottom: "2rem"
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem", flexWrap: "wrap", gap: "0.5rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <Sparkles size={20} color="var(--primary-600)" />
                  <div>
                    <h3 style={{ fontSize: "1.1rem", fontWeight: 800, color: "var(--slate-900)", margin: 0 }}>
                      AI Recommended Loan Amount
                    </h3>
                    <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", margin: "0.1rem 0 0 0" }}>
                      Automated risk-adjusted lending recommendation based on debt service capacity and ML default probability.
                    </p>
                  </div>
                </div>
                <span style={{ fontSize: "0.72rem", fontWeight: 700, color: "var(--primary-700)", background: "#ffffff", padding: "0.25rem 0.65rem", borderRadius: 9999, border: "1px solid var(--primary-200)" }}>
                  Decision-Support Recommendation (Non-Binding)
                </span>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: "1rem", marginBottom: "1rem" }}>
                <div style={{ background: "#ffffff", padding: "1rem", borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)" }}>
                  <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>Requested Loan</span>
                  <div style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--slate-800)", fontFamily: "var(--font-mono)", marginTop: "0.2rem" }}>
                    ₹{Number(formData.requested_amount || 0).toLocaleString()}
                  </div>
                  <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>{formData.loan_duration} Months</span>
                </div>

                <div style={{ background: "var(--primary-50)", padding: "1rem", borderRadius: "var(--radius-md)", border: "1.5px solid var(--primary-300)" }}>
                  <span style={{ fontSize: "0.72rem", color: "var(--primary-800)", textTransform: "uppercase", fontWeight: 700 }}>AI Recommended Sizing</span>
                  <div style={{ fontSize: "1.3rem", fontWeight: 800, color: "var(--primary-700)", fontFamily: "var(--font-mono)", marginTop: "0.2rem" }}>
                    ₹{Number(aiRecommendation?.recommended_amount || formData.requested_amount || 0).toLocaleString()}
                  </div>
                  <span style={{ fontSize: "0.7rem", color: "var(--primary-700)", fontWeight: 600 }}>Optimized Capacity</span>
                </div>

                <div style={{ background: "#ffffff", padding: "1rem", borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)" }}>
                  <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>Est. Monthly EMI</span>
                  <div style={{ fontSize: "1.2rem", fontWeight: 800, color: "var(--slate-800)", fontFamily: "var(--font-mono)", marginTop: "0.2rem" }}>
                    ₹{Number(aiRecommendation?.estimated_monthly_emi || Math.round(formData.requested_amount * 0.046)).toLocaleString()}
                  </div>
                  <span style={{ fontSize: "0.7rem", color: "var(--text-muted)" }}>@ 10.5% p.a. standard</span>
                </div>

                <div style={{ background: "#ffffff", padding: "1rem", borderRadius: "var(--radius-md)", border: "1px solid var(--border-subtle)" }}>
                  <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", textTransform: "uppercase", fontWeight: 700 }}>Projected DTI Ratio</span>
                  <div style={{ fontSize: "1.2rem", fontWeight: 800, color: "var(--slate-800)", fontFamily: "var(--font-mono)", marginTop: "0.2rem" }}>
                    {aiRecommendation?.projected_dti_ratio || 35.0}%
                  </div>
                  <span style={{ fontSize: "0.7rem", color: "var(--emerald-600)", fontWeight: 600 }}>Within 45% policy limit</span>
                </div>
              </div>

              <KeyUnderwritingInsights
                insights={aiRecommendation?.bullet_points}
                aiRecommendation={aiRecommendation}
                predictionData={predictionData}
                formData={formData}
              />
            </div>

            {/* Officer Final Decision Box (Mandatory Authority) */}
            <div style={{ border: "2px solid var(--slate-900)", borderRadius: "var(--radius-lg)", padding: "2rem", background: "#ffffff", marginBottom: "2rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "1rem" }}>
                <div>
                  <h3 style={{ fontSize: "1.15rem", fontWeight: 800, color: "var(--slate-900)", margin: 0 }}>
                    Loan Officer Final Determination
                  </h3>
                  <p style={{ fontSize: "0.85rem", color: "var(--text-muted)", margin: "0.2rem 0 0 0" }}>
                    The AI assessment and recommended amount provide advisory guidance. The final credit decision and approved amount rest solely with the loan officer.
                  </p>
                </div>
                <span className="badge badge-neutral" style={{ fontSize: "0.75rem", padding: "0.25rem 0.65rem" }}>
                  Officer Sign-off
                </span>
              </div>

              {/* Decision Radio Selector: Approve / Reject / Withdrawal */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: "1rem", marginBottom: "1.5rem" }}>
                {[
                  { id: "Approve", label: "Approve Loan Request", color: "var(--emerald-600)", bg: "var(--emerald-50)", desc: "Sanction loan with specified approved limit and terms" },
                  { id: "Reject", label: "Reject Loan Request", color: "var(--rose-600)", bg: "var(--rose-50)", desc: "Decline application due to risk criteria or leverage limits" },
                  { id: "Withdrawal", label: "Application Withdrawal", color: "var(--slate-600)", bg: "var(--slate-50)", desc: "Borrower requested cancellation or withdrawn from pipeline" }
                ].map((opt) => (
                  <div
                    key={opt.id}
                    onClick={() => {
                      if (decision !== opt.id) {
                        setDecision(opt.id);
                        setOfficerRemarks("");
                        setErrorMsg("");
                      }
                    }}
                    style={{
                      padding: "1.25rem",
                      borderRadius: "var(--radius-md)",
                      border: decision === opt.id ? `2px solid ${opt.color}` : "1px solid var(--slate-300)",
                      background: decision === opt.id ? opt.bg : "#ffffff",
                      cursor: "pointer",
                      textAlign: "center",
                      transition: "all 0.15s"
                    }}
                  >
                    <strong style={{ fontSize: "0.95rem", color: decision === opt.id ? opt.color : "var(--slate-800)", display: "block", marginBottom: "0.25rem" }}>
                      {opt.label}
                    </strong>
                    <span style={{ fontSize: "0.72rem", color: "var(--text-muted)" }}>
                      {opt.desc}
                    </span>
                  </div>
                ))}
              </div>

              {/* Conditional Fields based on Selected Decision */}
              {decision === "Approve" ? (
                <>
                  {/* Officer Approved Amount Input */}
                  <div style={{ background: "var(--slate-50)", padding: "1.25rem", borderRadius: "var(--radius-md)", border: "1px solid var(--slate-200)", marginBottom: "1.25rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                      <label className="form-label" style={{ fontWeight: 700, margin: 0 }}>
                        Officer Approved Amount (₹) *
                      </label>
                      <div style={{ display: "flex", gap: "0.5rem" }}>
                        {aiRecommendation && (
                          <button
                            type="button"
                            onClick={() => setOfficerApprovedAmount(aiRecommendation.recommended_amount)}
                            style={{ background: "#ffffff", border: "1px solid var(--primary-200)", borderRadius: 4, padding: "0.15rem 0.5rem", fontSize: "0.72rem", color: "var(--primary-700)", cursor: "pointer", fontWeight: 600 }}
                          >
                            Match AI Recommended (₹{Number(aiRecommendation.recommended_amount).toLocaleString()})
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setOfficerApprovedAmount(formData.requested_amount)}
                          style={{ background: "#ffffff", border: "1px solid var(--slate-300)", borderRadius: 4, padding: "0.15rem 0.5rem", fontSize: "0.72rem", color: "var(--slate-700)", cursor: "pointer", fontWeight: 600 }}
                        >
                          Match Requested (₹{Number(formData.requested_amount).toLocaleString()})
                        </button>
                      </div>
                    </div>
                    <input
                      type="number"
                      className="form-input"
                      value={officerApprovedAmount !== "" ? officerApprovedAmount : formData.requested_amount}
                      onChange={(e) => setOfficerApprovedAmount(e.target.value)}
                      placeholder="e.g. 5,00,000"
                      required
                    />
                  </div>

                  {/* Officer Remarks */}
                  <div className="form-group">
                    <label className="form-label">Officer Remarks &amp; Underwriting Justification *</label>
                    <textarea
                      className="form-textarea"
                      rows={3}
                      value={officerRemarks}
                      onChange={(e) => setOfficerRemarks(e.target.value)}
                      placeholder="Enter your detailed rationale for the credit decision..."
                      required
                    />
                  </div>

                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label">Approved / Proposed Interest Rate (% p.a.)</label>
                      <input
                        type="number"
                        step={0.25}
                        className="form-input"
                        value={interestRate}
                        onChange={(e) => setInterestRate(e.target.value)}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">EMI per Month (₹)</label>
                      <div style={{
                        height: 42,
                        background: "#f8fafc",
                        border: "1.5px solid var(--primary-200)",
                        borderRadius: "var(--radius-md)",
                        padding: "0 1rem",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "space-between",
                        fontWeight: 800,
                        color: "var(--primary-700)",
                        fontSize: "1.1rem",
                        fontFamily: "var(--font-mono)"
                      }}>
                        <span>₹{calculatedEmi.toLocaleString()} / mo</span>
                        <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", fontWeight: 500 }}>
                          for {formData.loan_duration || 24} mos
                        </span>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  {/* Officer Remarks ONLY for Reject and Withdrawal */}
                  <div className="form-group">
                    <label className="form-label">Officer Remarks &amp; Underwriting Justification *</label>
                    <textarea
                      className="form-textarea"
                      rows={3}
                      value={officerRemarks}
                      onChange={(e) => setOfficerRemarks(e.target.value)}
                      placeholder="Enter your detailed rationale for the credit decision..."
                      required
                    />
                  </div>
                </>
              )}

              <button
                onClick={handleSaveDecisionStep7}
                className={`btn ${decision === "Withdrawal" ? "btn-secondary" : decision === "Reject" ? "btn-danger" : "btn-primary"} btn-lg`}
                disabled={loading}
                style={{ width: "100%", marginTop: "1rem", padding: "0.9rem" }}
              >
                {loading
                  ? "Finalizing Decision..."
                  : decision === "Withdrawal"
                  ? "Save Application Withdrawal & Close"
                  : decision === "Reject"
                  ? "Save Rejection & Generate Dossier"
                  : "Save Complete Assessment & Generate Dossier"} <CheckCircle2 size={18} />
              </button>
            </div>

            {/* Navigation */}
            <div style={{ display: "flex", justifyContent: "space-between", borderTop: "1px solid var(--border-subtle)", paddingTop: "1.5rem" }}>
              <button onClick={() => setCurrentStep(2)} className="btn btn-secondary">
                <ArrowLeft size={16} /> Back to Risk Assessment
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Printable Report Modal */}
      {showReportModal && finalReportData && (
        <AssessmentReportModal
          reportData={finalReportData}
          onClose={() => {
            setShowReportModal(false);
            onFinish();
          }}
        />
      )}
    </>
  );
}
