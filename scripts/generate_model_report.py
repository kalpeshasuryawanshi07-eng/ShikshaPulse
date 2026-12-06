"""
Generate comprehensive model evaluation report with detailed metrics,
feature importance, and visualizations.
"""
from __future__ import annotations

import json
import pickle
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
import seaborn as sns
from sklearn.metrics import (
    accuracy_score,
    classification_report,
    confusion_matrix,
    f1_score,
    precision_recall_curve,
    precision_score,
    recall_score,
    roc_auc_score,
    roc_curve,
)
from sklearn.model_selection import train_test_split

# Set style for visualizations
sns.set_style('whitegrid')
plt.rcParams['figure.figsize'] = (10, 6)

BASE_DIR = Path(__file__).resolve().parents[1]
INPUT_PATH = BASE_DIR / 'data' / 'processed' / 'feature_dataset.csv'
MODEL_PATH = BASE_DIR / 'models' / 'attrition' / 'random_forest_attrition.pkl'
REPORT_DIR = BASE_DIR / 'models' / 'attrition' / 'reports'

REPORT_DIR.mkdir(parents=True, exist_ok=True)


def load_model_and_data():
    """Load trained model and feature dataset."""
    with MODEL_PATH.open('rb') as f:
        model = pickle.load(f)
    
    df = pd.read_csv(INPUT_PATH)
    
    feature_columns = [
        'school_category', 'school_type', 'rural_urban', 'lowclass', 'highclass', 'management',
        'teacher_count', 'male_teachers', 'female_teachers', 'transgender_teachers',
        'regular_teachers', 'contract_teachers', 'part_time_teachers', 'trained_teachers',
        'total_students_x', 'total_boys_x', 'total_girls_x', 'total_students_y', 'total_boys_y', 'total_girls_y',
        'enrolment_change', 'enrolment_growth_rate', 'teacher_shortage', 'teacher_gap_rate',
        'facility_score', 'facility_readiness', 'safety_score', 'safety_index'
    ]
    
    X = df[feature_columns].copy()
    y = df['attrition_flag'].astype(int)
    
    # Use same random state as training
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    
    return model, X_train, X_test, y_train, y_test, feature_columns


def calculate_metrics(model, X_test, y_test):
    """Calculate comprehensive evaluation metrics."""
    y_pred = model.predict(X_test)
    y_proba = model.predict_proba(X_test)[:, 1]
    
    metrics = {
        'accuracy': float(accuracy_score(y_test, y_pred)),
        'precision': float(precision_score(y_test, y_pred, zero_division=0)),
        'recall': float(recall_score(y_test, y_pred, zero_division=0)),
        'f1_score': float(f1_score(y_test, y_pred, zero_division=0)),
        'roc_auc': float(roc_auc_score(y_test, y_proba)),
        'confusion_matrix': confusion_matrix(y_test, y_pred).tolist(),
        'classification_report': classification_report(y_test, y_pred, zero_division=0, output_dict=True)
    }
    
    return metrics, y_pred, y_proba


def plot_confusion_matrix(y_test, y_pred, save_path):
    """Generate and save confusion matrix visualization."""
    cm = confusion_matrix(y_test, y_pred)
    
    plt.figure(figsize=(8, 6))
    sns.heatmap(cm, annot=True, fmt='d', cmap='Blues', 
                xticklabels=['Low Risk', 'High Risk'],
                yticklabels=['Low Risk', 'High Risk'])
    plt.title('Confusion Matrix - Attrition Prediction', fontsize=14, fontweight='bold')
    plt.ylabel('Actual', fontsize=12)
    plt.xlabel('Predicted', fontsize=12)
    plt.tight_layout()
    plt.savefig(save_path, dpi=300, bbox_inches='tight')
    plt.close()
    
    print(f'Saved confusion matrix to {save_path}')


def plot_feature_importance(model, feature_columns, save_path, top_n=15):
    """Generate and save feature importance visualization."""
    importances = model.feature_importances_
    feature_importance_df = pd.DataFrame({
        'feature': feature_columns,
        'importance': importances
    }).sort_values('importance', ascending=False)
    
    plt.figure(figsize=(10, 8))
    top_features = feature_importance_df.head(top_n)
    sns.barplot(data=top_features, x='importance', y='feature', palette='viridis')
    plt.title(f'Top {top_n} Feature Importance - Random Forest Model', fontsize=14, fontweight='bold')
    plt.xlabel('Importance Score', fontsize=12)
    plt.ylabel('Feature', fontsize=12)
    plt.tight_layout()
    plt.savefig(save_path, dpi=300, bbox_inches='tight')
    plt.close()
    
    print(f'Saved feature importance to {save_path}')
    
    return feature_importance_df


def plot_roc_curve(y_test, y_proba, roc_auc, save_path):
    """Generate and save ROC curve visualization."""
    fpr, tpr, _ = roc_curve(y_test, y_proba)
    
    plt.figure(figsize=(8, 6))
    plt.plot(fpr, tpr, color='darkorange', lw=2, label=f'ROC curve (AUC = {roc_auc:.4f})')
    plt.plot([0, 1], [0, 1], color='navy', lw=2, linestyle='--', label='Random Classifier')
    plt.xlim([0.0, 1.0])
    plt.ylim([0.0, 1.05])
    plt.xlabel('False Positive Rate', fontsize=12)
    plt.ylabel('True Positive Rate', fontsize=12)
    plt.title('ROC Curve - Attrition Prediction Model', fontsize=14, fontweight='bold')
    plt.legend(loc='lower right')
    plt.grid(alpha=0.3)
    plt.tight_layout()
    plt.savefig(save_path, dpi=300, bbox_inches='tight')
    plt.close()
    
    print(f'Saved ROC curve to {save_path}')


def plot_precision_recall_curve(y_test, y_proba, save_path):
    """Generate and save precision-recall curve visualization."""
    precision, recall, _ = precision_recall_curve(y_test, y_proba)
    
    plt.figure(figsize=(8, 6))
    plt.plot(recall, precision, color='blue', lw=2, label='Precision-Recall curve')
    plt.xlabel('Recall', fontsize=12)
    plt.ylabel('Precision', fontsize=12)
    plt.title('Precision-Recall Curve - Attrition Prediction Model', fontsize=14, fontweight='bold')
    plt.legend(loc='lower left')
    plt.grid(alpha=0.3)
    plt.tight_layout()
    plt.savefig(save_path, dpi=300, bbox_inches='tight')
    plt.close()
    
    print(f'Saved precision-recall curve to {save_path}')


def generate_text_report(metrics, feature_importance_df, X_train, X_test, save_path):
    """Generate comprehensive text report."""
    report_lines = [
        '=' * 80,
        'SHIKSHAPULSE ATTRITION PREDICTION MODEL - EVALUATION REPORT',
        '=' * 80,
        '',
        '1. MODEL INFORMATION',
        '-' * 80,
        f'Model Type: Random Forest Classifier',
        f'Training Samples: {len(X_train):,}',
        f'Test Samples: {len(X_test):,}',
        f'Number of Features: {len(feature_importance_df)}',
        '',
        '2. PERFORMANCE METRICS',
        '-' * 80,
        f'Accuracy:  {metrics["accuracy"]:.4f} ({metrics["accuracy"]*100:.2f}%)',
        f'Precision: {metrics["precision"]:.4f} ({metrics["precision"]*100:.2f}%)',
        f'Recall:    {metrics["recall"]:.4f} ({metrics["recall"]*100:.2f}%)',
        f'F1-Score:  {metrics["f1_score"]:.4f}',
        f'ROC-AUC:   {metrics["roc_auc"]:.4f}',
        '',
        '3. CONFUSION MATRIX',
        '-' * 80,
        f'True Negatives:  {metrics["confusion_matrix"][0][0]:,}',
        f'False Positives: {metrics["confusion_matrix"][0][1]:,}',
        f'False Negatives: {metrics["confusion_matrix"][1][0]:,}',
        f'True Positives:  {metrics["confusion_matrix"][1][1]:,}',
        '',
        '4. CLASSIFICATION REPORT',
        '-' * 80,
    ]
    
    for label, values in metrics['classification_report'].items():
        if isinstance(values, dict):
            report_lines.append(f'\nClass {label}:')
            report_lines.append(f'  Precision: {values["precision"]:.4f}')
            report_lines.append(f'  Recall:    {values["recall"]:.4f}')
            report_lines.append(f'  F1-Score:  {values["f1-score"]:.4f}')
            report_lines.append(f'  Support:   {values["support"]}')
    
    report_lines.extend([
        '',
        '5. TOP 10 MOST IMPORTANT FEATURES',
        '-' * 80,
    ])
    
    for idx, row in feature_importance_df.head(10).iterrows():
        report_lines.append(f'{row["feature"]:30s} {row["importance"]:.6f}')
    
    report_lines.extend([
        '',
        '6. MODEL INSIGHTS',
        '-' * 80,
        f'• The model achieves {metrics["accuracy"]*100:.2f}% accuracy on the test set.',
        f'• ROC-AUC score of {metrics["roc_auc"]:.4f} indicates {"excellent" if metrics["roc_auc"] > 0.9 else "good" if metrics["roc_auc"] > 0.8 else "moderate"} discrimination ability.',
        f'• The model correctly identifies {metrics["recall"]*100:.2f}% of at-risk schools (recall).',
        f'• Precision of {metrics["precision"]*100:.2f}% means the model is highly reliable when predicting attrition risk.',
        f'• Top predictive features: {", ".join(feature_importance_df.head(3)["feature"].tolist())}',
        '',
        '7. RECOMMENDATIONS',
        '-' * 80,
        '• Monitor schools flagged as high-risk for early intervention.',
        '• Focus resources on top predictive factors to reduce attrition.',
        '• Regular model retraining with updated data is recommended.',
        '• Consider feature engineering for continuous improvement.',
        '',
        '=' * 80,
        f'Report generated: {pd.Timestamp.now().strftime("%Y-%m-%d %H:%M:%S")}',
        '=' * 80,
    ])
    
    report_text = '\n'.join(report_lines)
    
    with open(save_path, 'w') as f:
        f.write(report_text)
    
    print(f'Saved text report to {save_path}')
    return report_text


def main():
    """Generate complete evaluation report."""
    print('Loading model and data...')
    model, X_train, X_test, y_train, y_test, feature_columns = load_model_and_data()
    
    print('Calculating metrics...')
    metrics, y_pred, y_proba = calculate_metrics(model, X_test, y_test)
    
    print('\nGenerating visualizations...')
    plot_confusion_matrix(y_test, y_pred, REPORT_DIR / 'confusion_matrix.png')
    feature_importance_df = plot_feature_importance(model, feature_columns, REPORT_DIR / 'feature_importance.png')
    plot_roc_curve(y_test, y_proba, metrics['roc_auc'], REPORT_DIR / 'roc_curve.png')
    plot_precision_recall_curve(y_test, y_proba, REPORT_DIR / 'precision_recall_curve.png')
    
    print('\nGenerating text report...')
    report_text = generate_text_report(metrics, feature_importance_df, X_train, X_test, REPORT_DIR / 'evaluation_report.txt')
    
    # Save metrics as JSON
    with open(REPORT_DIR / 'metrics.json', 'w') as f:
        json.dump(metrics, f, indent=2)
    print(f'Saved metrics JSON to {REPORT_DIR / "metrics.json"}')
    
    # Save feature importance as CSV
    feature_importance_df.to_csv(REPORT_DIR / 'feature_importance.csv', index=False)
    print(f'Saved feature importance CSV to {REPORT_DIR / "feature_importance.csv"}')
    
    print('\n' + '='*80)
    print('EVALUATION REPORT SUMMARY')
    print('='*80)
    print(report_text.split('2. PERFORMANCE METRICS')[1].split('3. CONFUSION MATRIX')[0])
    print('\nAll reports saved to:', REPORT_DIR)
    print('='*80)


if __name__ == '__main__':
    main()
