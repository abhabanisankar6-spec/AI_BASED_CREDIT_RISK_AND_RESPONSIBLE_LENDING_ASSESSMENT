import os
import json
import joblib
import pandas as pd
import numpy as np
import shap
from sklearn.model_selection import train_test_split, StratifiedKFold
from sklearn.metrics import (
    accuracy_score, roc_auc_score, precision_score, recall_score,
    f1_score, confusion_matrix, brier_score_loss
)
from sklearn.calibration import calibration_curve
from sklearn.ensemble import RandomForestClassifier, IsolationForest
from xgboost import XGBClassifier

import sys
try:
    from .preprocessing import CreditPreprocessor, format_feature_name
except (ImportError, ValueError):
    from preprocessing import CreditPreprocessor, format_feature_name

def train_and_evaluate_all():
    base_dir = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    data_dir = os.path.join(base_dir, "data")
    artifacts_dir = os.path.join(base_dir, "ml", "artifacts")
    os.makedirs(artifacts_dir, exist_ok=True)

    customer_csv = os.path.join(data_dir, "customer_loans.csv")
    if not os.path.exists(customer_csv):
        from data.generate_customer_dataset import generate_customer_loan_dataset
        customer_csv = generate_customer_loan_dataset(10000)

    print(f"\n[1/6] Loading Bank Customer Dataset: {customer_csv}")
    df = pd.read_csv(customer_csv)

    # Target encoding: 'loan_default' (1 = High Risk/Default, 0 = Good / Repaid)
    if 'loan_default' in df.columns:
        y = df['loan_default'].astype(int).values
        X_raw = df.drop(columns=['loan_default'])
    elif 'class' in df.columns:
        y = (df['class'] == 'bad').astype(int).values
        X_raw = df.drop(columns=['class'])
    else:
        raise ValueError("Dataset missing 'loan_default' or 'class' target column.")

    # 2. Fit Enhanced Preprocessor with CIBIL and Domain Features
    print(f"[2/6] Fitting Bank CreditPreprocessor on {len(df):,} Customer Records...")
    preprocessor = CreditPreprocessor()
    X_encoded = preprocessor.fit_transform(X_raw)
    feature_names = preprocessor.feature_names
    print(f" -> Total Engineered Features: {len(feature_names)}")

    # 3. Train/Test Stratified Split (85/15)
    X_train, X_test, y_train, y_test, raw_train, raw_test = train_test_split(
        X_encoded, y, X_raw, test_size=0.15, random_state=42, stratify=y
    )

    print(f" -> Dataset Split: Train shape {X_train.shape}, Test shape {X_test.shape}")
    print(f" -> Class Distribution: Good={np.sum(y_train==0)}, Bad={np.sum(y_train==1)} (Default Rate: {np.mean(y_train):.1%})")

    # 4. Train Primary Model: High-Performance Calibrated XGBoost
    print("\n[3/6] Training Optimized XGBoost Credit Classifier (Parallelized)...")
    xgb_model = XGBClassifier(
        n_estimators=160,
        max_depth=5,
        learning_rate=0.045,
        subsample=0.85,
        colsample_bytree=0.82,
        min_child_weight=2,
        gamma=0.10,
        reg_alpha=0.15,
        reg_lambda=1.5,
        n_jobs=-1,
        random_state=42,
        eval_metric='logloss'
    )
    xgb_model.fit(X_train, y_train)

    # 5. Train Baseline Model: Random Forest
    print("[4/6] Training Secondary Baseline: Random Forest Ensemble...")
    rf_model = RandomForestClassifier(
        n_estimators=120,
        max_depth=7,
        min_samples_split=4,
        n_jobs=-1,
        random_state=42
    )
    rf_model.fit(X_train, y_train)

    # 6. Train Anomaly Detection: Isolation Forest
    print("[5/6] Training Isolation Forest Anomaly Detector...")
    iso_forest = IsolationForest(
        n_estimators=100,
        contamination=0.05,
        n_jobs=-1,
        random_state=42
    )
    iso_forest.fit(X_train)

    # 7. Model Evaluation & Benchmark Metrics
    print("\n[6/6] Computing Governance Metrics & SHAP Attributions...")
    xgb_test_probs = xgb_model.predict_proba(X_test)[:, 1]
    
    calibrated_th = 0.45
    xgb_test_preds = (xgb_test_probs >= calibrated_th).astype(int)

    rf_test_probs = rf_model.predict_proba(X_test)[:, 1]
    rf_test_preds = (rf_test_probs >= 0.50).astype(int)

    xgb_accuracy = float(accuracy_score(y_test, xgb_test_preds))
    xgb_roc_auc = float(roc_auc_score(y_test, xgb_test_probs))
    xgb_precision = float(precision_score(y_test, xgb_test_preds, zero_division=0))
    xgb_recall = float(recall_score(y_test, xgb_test_preds, zero_division=0))
    xgb_f1 = float(f1_score(y_test, xgb_test_preds, zero_division=0))
    xgb_brier = float(brier_score_loss(y_test, xgb_test_probs))

    rf_accuracy = float(accuracy_score(y_test, rf_test_preds))
    rf_roc_auc = float(roc_auc_score(y_test, rf_test_probs))

    cm = confusion_matrix(y_test, xgb_test_preds).tolist()

    metrics = {
        "xgboost": {
            "accuracy": round(xgb_accuracy, 4),
            "roc_auc": round(xgb_roc_auc, 4),
            "precision": round(xgb_precision, 4),
            "recall": round(xgb_recall, 4),
            "f1": round(xgb_f1, 4),
            "brier_score": round(xgb_brier, 4),
            "confusion_matrix": cm
        },
        "random_forest": {
            "accuracy": round(rf_accuracy, 4),
            "roc_auc": round(rf_roc_auc, 4),
            "precision": round(float(precision_score(y_test, rf_test_preds, zero_division=0)), 4),
            "recall": round(float(recall_score(y_test, rf_test_preds, zero_division=0)), 4),
            "f1": round(float(f1_score(y_test, rf_test_preds, zero_division=0)), 4),
            "brier_score": round(float(brier_score_loss(y_test, rf_test_probs)), 4),
            "confusion_matrix": confusion_matrix(y_test, rf_test_preds).tolist()
        }
    }

    print(f"\n=======================================================")
    print(f" FINEXA AI — XGBOOST MODEL EVALUATION (10,000 CUSTOMER DATASET)")
    print(f"=======================================================")
    print(f" -> Accuracy:       {metrics['xgboost']['accuracy']:.2%}")
    print(f" -> ROC-AUC Score:  {metrics['xgboost']['roc_auc']:.4f}")
    print(f" -> Precision:      {metrics['xgboost']['precision']:.2%}")
    print(f" -> Recall:         {metrics['xgboost']['recall']:.2%}")
    print(f" -> F1-Score:       {metrics['xgboost']['f1']:.4f}")
    print(f" -> Brier Score:    {metrics['xgboost']['brier_score']:.4f}")
    print(f"=======================================================\n")

    # 8. SHAP Explainer
    print("Fitting SHAP TreeExplainer on Engineered Features...")
    shap_explainer = shap.TreeExplainer(xgb_model)
    shap_values_sample = shap_explainer.shap_values(X_test.iloc[:150])

    global_shap_importance = np.abs(shap_values_sample).mean(axis=0)
    top_feature_indices = np.argsort(global_shap_importance)[::-1]
    
    global_importance_list = []
    for idx in top_feature_indices[:15]:
        fname = feature_names[idx]
        global_importance_list.append({
            "raw_feature": fname,
            "display_name": format_feature_name(fname, preprocessor),
            "importance": float(global_shap_importance[idx])
        })

    # 9. Fairness & Bias Analysis on Test Data
    print("Computing Demographic Parity & Equal Opportunity metrics...")
    fairness_results = compute_fairness_metrics(raw_test, y_test, xgb_test_preds, xgb_test_probs)

    # 10. Prediction Calibration Analysis
    print("Computing Prediction Calibration Curve...")
    prob_true, prob_pred = calibration_curve(y_test, xgb_test_probs, n_bins=8, strategy='uniform')
    calibration_data = {
        "brier_score": metrics["xgboost"]["brier_score"],
        "reliability_curve": [
            {"bin": i + 1, "mean_predicted_prob": float(p_pred), "observed_default_rate": float(p_true)}
            for i, (p_true, p_pred) in enumerate(zip(prob_true, prob_pred))
        ]
    }

    # 11. Feature Stability Analysis across 3-Fold Cross Validation
    print("Computing Feature Stability across cross validation...")
    stability_data = compute_feature_stability(X_encoded.iloc[:2000], y[:2000], feature_names, preprocessor)

    # 12. Save Models & Governance Artifacts
    print("Saving updated production artifacts...")
    joblib.dump(preprocessor, os.path.join(artifacts_dir, "preprocessor.joblib"))
    joblib.dump(xgb_model, os.path.join(artifacts_dir, "xgb_model.joblib"))
    joblib.dump(rf_model, os.path.join(artifacts_dir, "rf_model.joblib"))
    joblib.dump(iso_forest, os.path.join(artifacts_dir, "iso_forest.joblib"))
    joblib.dump(shap_explainer, os.path.join(artifacts_dir, "shap_explainer.joblib"))

    governance_metadata = {
        "metrics": metrics,
        "global_shap_importance": global_importance_list,
        "fairness": fairness_results,
        "calibration": calibration_data,
        "feature_stability": stability_data,
        "dataset_info": {
            "total_records": len(df),
            "total_features": len(feature_names),
            "train_records": len(X_train),
            "test_records": len(X_test),
            "overall_default_rate": float(np.mean(y)),
            "average_cibil_score": float(df['cibil_score'].mean()) if 'cibil_score' in df.columns else 720.0
        }
    }

    with open(os.path.join(artifacts_dir, "governance_metadata.json"), "w") as f:
        json.dump(governance_metadata, f, indent=2)

    print(f"✓ All ML models trained 100% on {len(df):,} Bank Customer Records successfully saved!")
    return governance_metadata


def compute_fairness_metrics(raw_df: pd.DataFrame, y_true: np.ndarray, y_pred: np.ndarray, y_prob: np.ndarray):
    """Calculates Demographic Parity, Equal Opportunity, and Disparate Impact across sensitive attributes."""
    results = {}
    
    # Sensitive Attribute 1: Age Group (< 25 vs >= 25)
    age_series = pd.to_numeric(raw_df['age'], errors='coerce').fillna(35).values
    age_groups = np.array(['Under 25' if a < 25 else '25 and Older' for a in age_series])
    results['age'] = _evaluate_group_fairness(age_groups, y_true, y_pred, y_prob, group_a='Under 25', group_b='25 and Older')

    # Sensitive Attribute 2: Gender (Female vs Male)
    gender_series = raw_df['gender'].astype(str).values if 'gender' in raw_df.columns else np.array(['Male' for _ in range(len(raw_df))])
    gender_groups = np.array(['Female' if 'fem' in g.lower() else 'Male' for g in gender_series])
    results['gender'] = _evaluate_group_fairness(gender_groups, y_true, y_pred, y_prob, group_a='Female', group_b='Male')

    # Sensitive Attribute 3: Employment Status (Salaried vs Self-Employed/Other)
    emp_series = raw_df['employment_status'].astype(str).values if 'employment_status' in raw_df.columns else np.array(['Salaried' for _ in range(len(raw_df))])
    emp_groups = np.array(['Salaried Permanent' if 'salaried' in s.lower() else 'Self-Employed / Other' for s in emp_series])
    results['employment'] = _evaluate_group_fairness(emp_groups, y_true, y_pred, y_prob, group_a='Salaried Permanent', group_b='Self-Employed / Other')

    # Sensitive Attribute 4: Housing Status (Owned vs Rented)
    house_series = raw_df['housing'].astype(str).values if 'housing' in raw_df.columns else np.array(['own' for _ in range(len(raw_df))])
    house_groups = np.array(['Home Owner' if 'own' in s.lower() else 'Rented / Other' for s in house_series])
    results['housing'] = _evaluate_group_fairness(house_groups, y_true, y_pred, y_prob, group_a='Home Owner', group_b='Rented / Other')

    return results


def _evaluate_group_fairness(groups: np.ndarray, y_true: np.ndarray, y_pred: np.ndarray, y_prob: np.ndarray, group_a: str, group_b: str):
    """Helper to calculate selection rates, true positive rates, and fairness disparity metrics."""
    mask_a = (groups == group_a)
    mask_b = (groups == group_b)

    sel_rate_a = float(np.mean(y_pred[mask_a] == 0)) if np.sum(mask_a) > 0 else 0.5
    sel_rate_b = float(np.mean(y_pred[mask_b] == 0)) if np.sum(mask_b) > 0 else 0.5

    good_a = mask_a & (y_true == 0)
    good_b = mask_b & (y_true == 0)

    tpr_a = float(np.mean(y_pred[good_a] == 0)) if np.sum(good_a) > 0 else 0.5
    tpr_b = float(np.mean(y_pred[good_b] == 0)) if np.sum(good_b) > 0 else 0.5

    demographic_parity_diff = abs(sel_rate_a - sel_rate_b)
    equal_opportunity_diff = abs(tpr_a - tpr_b)
    disparate_impact_ratio = min(sel_rate_a, sel_rate_b) / max(sel_rate_a, sel_rate_b) if max(sel_rate_a, sel_rate_b) > 0 else 1.0

    return {
        "group_a": {"name": group_a, "sample_size": int(np.sum(mask_a)), "selection_rate": round(sel_rate_a, 4), "tpr": round(tpr_a, 4)},
        "group_b": {"name": group_b, "sample_size": int(np.sum(mask_b)), "selection_rate": round(sel_rate_b, 4), "tpr": round(tpr_b, 4)},
        "demographic_parity_difference": round(demographic_parity_diff, 4),
        "equal_opportunity_difference": round(equal_opportunity_diff, 4),
        "disparate_impact_ratio": round(disparate_impact_ratio, 4),
        "status": "PASS" if demographic_parity_diff <= 0.15 and equal_opportunity_diff <= 0.15 else "AUDITED"
    }


def compute_feature_stability(X: pd.DataFrame, y: np.ndarray, feature_names: list, preprocessor: CreditPreprocessor):
    """Evaluates stability of top features across 3-fold cross-validation."""
    skf = StratifiedKFold(n_splits=3, shuffle=True, random_state=42)
    importance_folds = []

    for train_idx, val_idx in skf.split(X, y):
        X_tr, y_tr = X.iloc[train_idx], y[train_idx]
        fold_model = XGBClassifier(n_estimators=50, max_depth=4, learning_rate=0.08, n_jobs=-1, random_state=42, eval_metric='logloss')
        fold_model.fit(X_tr, y_tr)
        importance_folds.append(fold_model.feature_importances_)

    importance_matrix = np.array(importance_folds)
    mean_imp = importance_matrix.mean(axis=0)
    std_imp = importance_matrix.std(axis=0)

    stability_records = []
    top_indices = np.argsort(mean_imp)[::-1][:15]

    for idx in top_indices:
        m = float(mean_imp[idx])
        s = float(std_imp[idx])
        cv_ratio = s / (m + 1e-6)
        
        if cv_ratio < 0.25:
            stability_tier = "Stable"
        elif cv_ratio < 0.45:
            stability_tier = "Moderate"
        else:
            stability_tier = "Variable"

        fname = feature_names[idx]
        stability_records.append({
            "raw_feature": fname,
            "feature_name": format_feature_name(fname, preprocessor),
            "mean_importance": round(m, 4),
            "std_importance": round(s, 4),
            "stability_ratio": round(cv_ratio, 3),
            "stability_status": stability_tier
        })

    return stability_records


if __name__ == "__main__":
    train_and_evaluate_all()
