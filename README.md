# Finexa AI — AI-Driven Credit Risk & Responsible Lending Assessment Platform

![FastAPI](https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white)
![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![XGBoost](https://img.shields.io/badge/XGBoost-EB5424?style=flat-square)
![SHAP](https://img.shields.io/badge/Explainability-SHAP-blue?style=flat-square)

> **Internal Decision Support System for Financial Institutions**  
> *Transparent, explainable, and responsible AI-assisted credit assessment designed for credit officers in banks, NBFCs, and microfinance institutions.*

---

## 1. Project Overview & Core Mission
**Finexa AI** is an internal AI-assisted credit underwriting and responsible lending platform. It is engineered specifically for **financial officers** who sit directly with borrowers, gather declared financial metrics, review supporting documentation, and evaluate creditworthiness with institutional-grade explainability.
### The Core Problem
The central question in modern credit risk is **not**:
> *"Can AI predict whether someone gets a loan?"*

The core problem is:
> **"How can AI-assisted credit assessment become more explainable, responsible, transparent, and useful to financial officers?"**

### Human-in-the-Loop Philosophy
- **Decision Authority:** Finexa AI provides statistical decision support. The final credit decision (**Approve**, **Reject**, or **Withdraw**) remains exclusively with the human financial officer.
- **Responsible Terminology:** The system never claims to be fraud and avoids labels like "guaranteed approval." Discrepancies are flagged responsibly as *"Potential Inconsistency Detected"* or *"Further Review Recommended."*
---

## 2. Architecture Diagram

```mermaid
graph TD
    subgraph Frontend ["React + Vite Frontend (Port 5173)"]
        Landing["Public Landing Page"]
        Login["Officer Login (EMP-8821)"]
        Workspace["Officer Workspace & Demo Loaders"]
        Wizard["8-Step Assessment Workflow"]
        History["Assessment History & Search"]
        Insights["Model Insights & Governance Hub"]
        Dossier["Printable / Exportable Report"]
    end

    subgraph Backend ["FastAPI Backend (Port 8000)"]
        AuthRouter["/auth (Session & Officer Credentials)"]
        AppsRouter["/applications (Application CRUD & Auto-ID FIN-2026-XXXXX)"]
        VerifyRouter["/verification (Document Consistency Analysis)"]
        MLRouter["/ml (Predict, SHAP, Anomaly, Fairness, Calibration, Stability, Scenario)"]
        ReportRouter["/report (Consolidated Dossier & PDF Layout)"]
        DB[(SQLite Database - finexa.db)]
    end

    subgraph ML ["Machine Learning & Governance Suite (No Fake AI)"]
        CustomerData["Unified Bank Customer Dataset (1,500 Records + CIBIL)"]
        Prep["One-Hot & Numerical Preprocessor Pipeline"]
        XGB["Primary Model: XGBoost Classifier (ROC-AUC 0.7903)"]
        RF["Baseline Model: Random Forest Ensemble (ROC-AUC 0.7879)"]
        SHAPEngine["SHAP TreeExplainer (Feature Attribution)"]
        IsoForest["Isolation Forest (Statistical Outlier Scoring)"]
        Fairness["Fairness Engine (Demographic Parity, Equal Opportunity, Disparate Impact)"]
        Calib["Prediction Calibration & Brier Score (Brier < 0.20)"]
        Stability["Feature Stability (5-Fold Stratified CV Variance)"]
        Scenario["What-If Scenario Simulator (Dynamic Score Delta)"]
    end

    Wizard --> AppsRouter
    Wizard --> VerifyRouter
    Wizard --> MLRouter
    MLRouter --> XGB
    MLRouter --> SHAPEngine
    MLRouter --> IsoForest
    MLRouter --> Fairness
    MLRouter --> Calib
    MLRouter --> Stability
    MLRouter --> Scenario
    AppsRouter --> DB
    VerifyRouter --> DB
```

---

## 3. Technology Stack

### Frontend
- **Framework:** React 19 + Vite
- **Styling:** Modular Vanilla CSS Design System with custom tokens (`--slate`, `--primary`, `--emerald`, `--amber`, `--rose`), responsive grids, and glassmorphism micro-interactions.
- **Data Visualization:** Recharts (SHAP horizontal waterfall bars, Fairness comparison bars, Calibration reliability curves).
- **Icons:** Lucide React

### Backend
- **Framework:** Python 3.10+ / FastAPI
- **Web Server:** Uvicorn
- **ORM & Database:** SQLAlchemy with SQLite (`finexa.db`)
- **Validation:** Pydantic v2

### Machine Learning (All Real Computations)
- **Primary Credit Model:** `XGBoost Classifier` (Outputs risk probability %, 0-100 score, and `LOW RISK`, `MODERATE RISK`, `HIGH RISK` categories).
- **Baseline Model:** `Random Forest Classifier` (For ensemble cross-validation).
- **Explainability:** `SHAP TreeExplainer` (Positive risk escalators vs negative risk mitigators).
- **Anomaly Detection:** `scikit-learn Isolation Forest` (Statistical outlier index and dimension analysis).
- **Fairness & Bias Analysis:** Demographic Parity Difference, Equal Opportunity Difference, Disparate Impact Ratio across Age, Gender, and Foreign Worker attributes.
- **Prediction Calibration:** `sklearn.calibration.calibration_curve` and Brier score loss calculation.
- **Feature Stability:** 5-Fold Stratified Cross-Validation importance variance (Mean, $\sigma$, Coefficient of Variation).
- **Scenario Simulator:** Live parameter re-prediction and score delta calculator.

---

## 4. The 8-Step Assessment Workflow

```
1. Applicant Info (Section A-D, Auto ID FIN-2026-XXXXX)
2. Document Consistency Verification (Declared vs Extracted)
3. AI Credit Risk Prediction (XGBoost Real Score / 100)
4. SHAP Explainability (Waterfall Attribution)
5. Statistical Anomaly Detection (Isolation Forest)
6. Interactive Future-Risk Scenario Simulator (Live Score Delta)
8. Final Assessment & Human Officer Decision (Approve/Reject/Refer)
```

1. **Step 1: Borrower Information Form:** Multi-section form capturing basic demographics, employment, monthly income/expenses, requested amount, duration, and credit history. Automatically assigns an institutional ID like `FIN-2026-80974`.
2. **Step 2: Document Verification:** Compares declared income against supporting documents (salary slips, bank statements, ITR) and calculates mathematical variance (e.g. `<= 5%` = `Information Consistent`, `> 5%` = `Potential Inconsistency Detected`).
3. **Step 3: AI Credit Risk Prediction:** Runs the trained XGBoost model to generate a calibrated risk score (0-100), default probability, and risk category with Random Forest comparison.
4. **Step 4: SHAP Explainability:** Deconstructs the exact prediction using SHAP TreeExplainer, showing factors increasing risk (red) vs factors reducing risk (green) in human-readable terms.
5. **Step 5: Statistical Anomaly Detection:** Uses Isolation Forest to identify statistical outliers without making fraud allegations.
6. **Step 6: Responsible AI Analysis:** Displays group fairness comparisons (Demographic Parity, Equal Opportunity), empirical calibration curves, and 5-fold CV feature stability rankings.
7. **Step 7: What-If Scenario Simulator:** Allows the officer to adjust income, loan amount, or debt obligations and observe dynamic risk score changes in real time.
8. **Step 8: Final Human Decision:** The loan officer records the binding lending decision (**Approved**, **Rejected**, **Further Review**), interest rate, and remarks, generating an official printable assessment dossier.

---

## 5. Quick Start & Installation Guide

### Prerequisites
- Python 3.10+
- Node.js 18+ and npm

### 1. Clone & Set Up Backend
```bash
# Navigate to project root
cd "Finexa AI"

# Install backend dependencies
pip install -r backend/requirements.txt

# Generate Bank Customer Dataset and train ML models
python backend/data/generate_customer_dataset.py
python -m backend.ml.train

# Run automated backend test suite
python backend/test_api.py
```

### 2. Start the Backend API Server
```bash
python -m uvicorn backend.main:app --port 8000 --reload
```
*API will be live at `http://127.0.0.1:8000` with Swagger docs at `http://127.0.0.1:8000/docs`.*

### 3. Start the Frontend Application
```bash
# In a separate terminal
cd frontend
npm install
npm run dev
```
*Frontend will be live at `http://127.0.0.1:5173/`.*

---

## 6. Financial Officer Credentials

| Role | Employee ID | Password |
| :--- | :--- | :--- |
| **Credit Assessment Officer** | `EMP-2026` | `emp@2026` |

### Fast-Track Demo Applicant Profiles
- **Rahul Sharma (Stable / Low Risk):** High savings, 7+ years employment, pristine repayment track record $\rightarrow$ Low Risk Score (~6/100).
- **Vikram Mehta (Higher Risk):** Short employment, overdrawn checking status, previous repayment delays $\rightarrow$ High Risk Score (~71/100).
- **Priya Sen (Unusual / Anomalous Profile):** Atypical requested amount and leverage ratio $\rightarrow$ Statistical Outlier detected by Isolation Forest.

---

## 7. Backend API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/auth/login` | Authenticate officer session |
| `GET` | `/auth/me` | Current officer profile |
| `GET` | `/applications/demo/profiles` | Curated hackathon demo applicant profiles |
| `POST` | `/applications` | Create applicant and application (`FIN-2026-XXXXX`) |
| `GET` | `/applications` | Search and list applications |
| `GET` | `/applications/{id}` | Full application detail view |
| `POST` | `/applications/{id}/verification` | Run document consistency check |
| `POST` | `/applications/{id}/predict` | Real XGBoost credit risk prediction |
| `GET` | `/applications/{id}/explanation` | Real SHAP feature attribution |
| `GET` | `/applications/{id}/anomaly` | Isolation Forest anomaly detection |
| `GET` | `/applications/{id}/fairness` | Fairness audit across protected cohorts |
| `GET` | `/applications/{id}/calibration` | Prediction calibration curve & Brier score |
| `GET` | `/applications/{id}/stability` | 5-Fold cross-validation feature stability |
| `POST` | `/applications/{id}/scenario` | Real-time What-If scenario evaluation |
| `POST` | `/applications/{id}/decision` | Record human officer decision & notes |
| `GET` | `/applications/{id}/report` | Consolidated printable assessment dossier |
| `GET` | `/ml/model-insights` | Global model governance & benchmarks |

---

## 8. Responsible AI & Ethical Governance
- **No Fabricated AI Metrics:** All prediction scores, SHAP values, anomaly indices, fairness differences, and calibration Brier scores are computed from genuine scikit-learn/XGBoost models trained on authentic Indian Bank Customer loan data with verified CIBIL scores.
- **Fairness Benchmarks:** Demographic Parity Difference and Equal Opportunity Difference are continuously monitored against the 15% threshold; Disparate Impact is evaluated against the regulatory 80% four-fifths standard.
- **Advisory Safeguards:** AI outputs are strictly non-binding decision support tools. No loan is ever automatically denied or approved by algorithm alone.
