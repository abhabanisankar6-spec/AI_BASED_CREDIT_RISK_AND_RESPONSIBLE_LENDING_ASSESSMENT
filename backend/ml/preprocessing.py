import os
import re
import pandas as pd
import numpy as np
from sklearn.preprocessing import OneHotEncoder

FEATURE_LABELS = {
    'cibil_score': 'CIBIL / Credit Bureau Score',
    'monthly_income': 'Monthly Net Income (₹)',
    'monthly_expenses': 'Monthly Living Expenses (₹)',
    'existing_debts': 'Active Monthly Debt Obligations (₹)',
    'requested_amount': 'Requested Loan Principal (₹)',
    'credit_amount': 'Requested Loan Principal (₹)',
    'loan_duration': 'Loan Duration (Months)',
    'duration': 'Loan Duration (Months)',
    'installment_commitment': 'Estimated Installment Tier (% of Income)',
    'age': 'Applicant Age',
    'existing_credits': 'Number of Active Credit Lines',
    'purpose': 'Loan Purpose',
    'employment_status': 'Employment Classification',
    'years_employed': 'Employment Tenure',
    'employment': 'Employment Tenure',
    'housing': 'Residential Accommodation Status',
    'savings_status': 'Liquid Savings & Deposit Reserves',
    'checking_status': 'Primary Checking Account Liquidity',
    'credit_history': 'Credit Repayment Track Record',
    
    # Engineered Underwriting Risk Features
    'cibil_risk_index': 'CIBIL Credit Risk Index',
    'monthly_credit_burden': 'Projected Monthly EMI Obligation (₹)',
    'dti_ratio': 'Debt-to-Income (DTI) Leverage Ratio',
    'net_surplus_income': 'Net Uncommitted Monthly Cash Surplus (₹)',
    'credit_to_income_ratio': 'Loan-to-Annualized Income Multiplier',
    'compound_risk_index': 'Composite Liquidity & Credit Reserve Score',
    'liquidity_stress': 'Cash Flow Liquidity Stress Indicator',
    'solvency_index': 'Employment & Housing Stability Index',
    'flag_critical_cibil': 'Subprime CIBIL Bureau Alert (< 650)',
    'flag_prime_borrower': 'Prime Tier Borrower Archetype (CIBIL 750+)'
}

CATEGORICAL_COLS = [
    'purpose', 'employment_status', 'years_employed',
    'housing', 'savings_status', 'checking_status', 'credit_history'
]

NUMERICAL_COLS = [
    'cibil_score', 'monthly_income', 'monthly_expenses', 'existing_debts',
    'requested_amount', 'loan_duration', 'installment_commitment', 'age', 'existing_credits'
]

ENGINEERED_COLS = [
    'cibil_risk_index', 'monthly_credit_burden', 'dti_ratio',
    'net_surplus_income', 'credit_to_income_ratio', 'compound_risk_index',
    'liquidity_stress', 'solvency_index', 'flag_critical_cibil', 'flag_prime_borrower'
]

def sanitize_name(name: str) -> str:
    """Sanitize feature name to satisfy XGBoost naming constraints."""
    s = str(name)
    s = s.replace('<=', '_lte_').replace('>=', '_gte_')
    s = s.replace('<', '_lt_').replace('>', '_gt_')
    s = s.replace('[', '').replace(']', '').replace('(', '').replace(')', '')
    s = s.replace('/', '_').replace(' ', '_').replace('-', '_')
    s = re.sub(r'_+', '_', s).strip('_')
    return s

def compute_engineered_features(df: pd.DataFrame) -> pd.DataFrame:
    """Computes high-signal domain risk features from customer parameters."""
    d = df.copy()
    
    # Harmonize column aliases
    if 'credit_amount' in d.columns and 'requested_amount' not in d.columns:
        d['requested_amount'] = d['credit_amount']
    elif 'requested_amount' in d.columns and 'credit_amount' not in d.columns:
        d['credit_amount'] = d['requested_amount']

    if 'duration' in d.columns and 'loan_duration' not in d.columns:
        d['loan_duration'] = d['duration']
    elif 'loan_duration' in d.columns and 'duration' not in d.columns:
        d['duration'] = d['loan_duration']

    if 'employment' in d.columns and 'years_employed' not in d.columns:
        d['years_employed'] = d['employment']
    elif 'years_employed' in d.columns and 'employment' not in d.columns:
        d['employment'] = d['years_employed']

    if 'cibil_score' not in d.columns:
        d['cibil_score'] = 720.0

    # Ensure numeric columns
    for col in NUMERICAL_COLS:
        if col not in d.columns:
            d[col] = 0
        d[col] = pd.to_numeric(d[col], errors='coerce').fillna(0)

    # 1. Ratios & Interactions
    req_amt = d['requested_amount'].clip(lower=1000)
    duration = d['loan_duration'].clip(lower=1)
    income = d['monthly_income'].clip(lower=1000)
    debts = d['existing_debts']
    cibil = d['cibil_score'].clip(lower=300, upper=900)

    # Monthly EMI approximation (10.5% p.a.)
    r = (10.5 / 100.0) / 12.0
    d['monthly_credit_burden'] = (req_amt * r) / (1.0 - (1.0 + r)**(-duration))
    d['monthly_credit_burden'] = d['monthly_credit_burden'].fillna(req_amt / duration)
    
    d['dti_ratio'] = (debts + d['monthly_credit_burden']) / income
    d['net_surplus_income'] = income - d['monthly_expenses'] - debts - d['monthly_credit_burden']
    d['credit_to_income_ratio'] = req_amt / (income * 12.0)
    d['cibil_risk_index'] = (850.0 - cibil) / 550.0

    # 2. Risk Mappings
    chk_map = {'<0': 4, 'no checking': 3, '0<=X<200': 2, '>=200': 0}
    sav_map = {'<100': 4, 'no known savings': 3, '100<=X<500': 2, '500<=X<1000': 1, '>=1000': 0}
    hist_map = {'critical/other existing credit': 4, 'delayed previously': 3, 'no credits/all paid': 2, 'existing paid': 1, 'all paid': 0}
    emp_map = {'<1': 1, '1<=X<4': 2, '4<=X<7': 3, '>=7': 4}
    house_map = {'own': 0, 'for free': 1, 'rent': 2}

    chk_risk = d['checking_status'].astype(str).map(chk_map).fillna(2)
    sav_risk = d['savings_status'].astype(str).map(sav_map).fillna(2)
    hist_risk = d['credit_history'].astype(str).map(hist_map).fillna(1)
    emp_score = d['years_employed'].astype(str).map(emp_map).fillna(2)
    house_risk = d['housing'].astype(str).map(house_map).fillna(1)

    # 3. Compound indices
    d['compound_risk_index'] = (chk_risk * 2.5) + (sav_risk * 2.0) + (hist_risk * 3.0) + (house_risk * 1.5) - (emp_score * 1.8)
    d['liquidity_stress'] = chk_risk * d['dti_ratio'].clip(upper=3.0)
    d['solvency_index'] = (emp_score * 2.5) / (d['dti_ratio'].clip(lower=0.1))

    # 4. Binary Flags
    d['flag_critical_cibil'] = (cibil < 650).astype(float)
    d['flag_prime_borrower'] = ((cibil >= 750) & (d['dti_ratio'] <= 0.35) & (hist_risk <= 1)).astype(float)

    return d

class CreditPreprocessor:
    def __init__(self):
        self.encoder = OneHotEncoder(sparse_output=False, handle_unknown='ignore')
        self.feature_names = []
        self.raw_feature_map = {}
        self.categorical_cols = CATEGORICAL_COLS
        self.numerical_cols = NUMERICAL_COLS
        self.engineered_cols = ENGINEERED_COLS
        self.is_fitted = False

    def fit(self, df: pd.DataFrame):
        X = df.copy()
        for col in ['loan_default', 'class']:
            if col in X.columns:
                X = X.drop(columns=[col])

        # Fill missing categoricals
        for col in self.categorical_cols:
            if col not in X.columns:
                X[col] = 'none'
            X[col] = X[col].astype(str)

        X = compute_engineered_features(X)
        self.encoder.fit(X[self.categorical_cols])
        raw_cat_names = self.encoder.get_feature_names_out(self.categorical_cols).tolist()

        # Build feature list and human display mappings
        sanitized_names = []
        all_numeric = self.numerical_cols + self.engineered_cols

        for col in all_numeric:
            s_name = sanitize_name(col)
            sanitized_names.append(s_name)
            self.raw_feature_map[s_name] = FEATURE_LABELS.get(col, col.replace('_', ' ').title())

        for raw_name in raw_cat_names:
            s_name = sanitize_name(raw_name)
            sanitized_names.append(s_name)
            for cat in self.categorical_cols:
                if raw_name.startswith(cat + '_'):
                    val = raw_name[len(cat) + 1:]
                    base_label = FEATURE_LABELS.get(cat, cat.replace('_', ' ').title())
                    self.raw_feature_map[s_name] = f"{base_label}: {val}"
                    break
            if s_name not in self.raw_feature_map:
                self.raw_feature_map[s_name] = raw_name

        self.feature_names = sanitized_names
        self.is_fitted = True
        return self

    def transform(self, df: pd.DataFrame) -> pd.DataFrame:
        if not self.is_fitted:
            raise ValueError("CreditPreprocessor must be fitted before transforming data.")

        X = df.copy()
        for col in ['loan_default', 'class']:
            if col in X.columns:
                X = X.drop(columns=[col])

        # Ensure all numerical columns exist
        for col in self.numerical_cols:
            if col not in X.columns:
                if col == 'cibil_score':
                    X[col] = 720
                else:
                    X[col] = 0
            X[col] = pd.to_numeric(X[col], errors='coerce').fillna(0)

        # Ensure all categorical columns exist
        for col in self.categorical_cols:
            if col not in X.columns:
                if col == 'purpose':
                    X[col] = 'personal'
                elif col == 'employment_status':
                    X[col] = 'Salaried Permanent'
                elif col == 'housing':
                    X[col] = 'own'
                else:
                    X[col] = 'none'
            X[col] = X[col].astype(str)

        # Compute engineered features
        X = compute_engineered_features(X)

        all_numeric = self.numerical_cols + self.engineered_cols
        num_part = X[all_numeric].values
        cat_part = self.encoder.transform(X[self.categorical_cols])

        transformed_arr = np.hstack([num_part, cat_part])
        return pd.DataFrame(transformed_arr, columns=self.feature_names)

    def fit_transform(self, df: pd.DataFrame) -> pd.DataFrame:
        return self.fit(df).transform(df)

# Value overrides for clean underwriting display
CATEGORY_VAL_MAP = {
    'all paid': 'All Prior Credits Fully Repaid (Zero Defaults)',
    'existing paid': 'Active Credit Lines in Good Standing',
    'delayed previously': 'Prior Repayment Delays / 30+ DPD History',
    'critical/other existing credit': 'Subprime Track Record / Critical Accounts',
    'no credits/all paid': 'Clean Repayment Track Record',
    'own': 'Self-Owned Residential Property',
    'rent': 'Rented Accommodation',
    'for free': 'Company / Family Provided Housing',
    'home': 'Home Purchase / Construction',
    'auto': 'Automobile / Vehicle Financing',
    'personal': 'Personal & Emergency Financing',
    'business': 'Commercial / Working Capital',
    'education': 'Higher Education Funding',
    'salaried permanent': 'Permanent Salaried Professional',
    'self-employed business': 'Self-Employed Business Owner',
    'govt / psu employee': 'Government / PSU Employee',
    'contractual professional': 'Contractual / Professional'
}

def format_feature_name(raw_name: str, preprocessor: CreditPreprocessor = None) -> str:
    """Format sanitized feature name into a clean, professional banking label."""
    if raw_name in FEATURE_LABELS:
        return FEATURE_LABELS[raw_name]

    orig_label = ""
    if preprocessor and hasattr(preprocessor, "raw_feature_map") and raw_name in preprocessor.raw_feature_map:
        orig_label = preprocessor.raw_feature_map[raw_name]
    
    for cat_col, cat_title in FEATURE_LABELS.items():
        prefix_under = cat_col + "_"
        prefix_colon = cat_title + ":"
        
        if raw_name.startswith(prefix_under):
            raw_val = raw_name[len(prefix_under):].replace('_', ' ')
            clean_val = CATEGORY_VAL_MAP.get(raw_val.lower(), raw_val.title())
            return f"{cat_title}: {clean_val}"
            
        if orig_label and orig_label.startswith(prefix_colon):
            raw_val = orig_label[len(prefix_colon):].strip()
            clean_val = CATEGORY_VAL_MAP.get(raw_val.lower(), raw_val)
            return f"{cat_title}: {clean_val}"

    if orig_label:
        for k, v in FEATURE_LABELS.items():
            if k.replace('_', ' ').lower() in orig_label.lower():
                return orig_label.replace(k.replace('_', ' ').title(), v)
        return orig_label

    cleaned = raw_name.replace('_lte_', ' <= ').replace('_gte_', ' >= ')
    cleaned = cleaned.replace('_lt_', ' < ').replace('_gt_', ' > ')
    return cleaned.replace('_', ' ').title()
