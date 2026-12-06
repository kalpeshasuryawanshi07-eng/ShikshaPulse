from __future__ import annotations

from pathlib import Path

import pandas as pd

from ml.attrition.evaluate import evaluate_model
from ml.attrition.train import train_model

BASE_DIR = Path(__file__).resolve().parents[1]
INPUT_PATH = BASE_DIR / 'data' / 'processed' / 'feature_dataset.csv'
MODEL_PATH = BASE_DIR / 'models' / 'attrition' / 'random_forest_attrition.pkl'


def main() -> None:
    df = pd.read_csv(INPUT_PATH)

    # Use only numeric feature columns for model training.
    feature_columns = [
        'school_category', 'school_type', 'rural_urban', 'lowclass', 'highclass', 'management',
        'teacher_count', 'male_teachers', 'female_teachers', 'transgender_teachers',
        'regular_teachers', 'contract_teachers', 'part_time_teachers', 'trained_teachers',
        'total_students_x', 'total_boys_x', 'total_girls_x', 'total_students_y', 'total_boys_y', 'total_girls_y',
        'enrolment_change', 'enrolment_growth_rate', 'teacher_shortage', 'teacher_gap_rate',
        'facility_score', 'facility_readiness', 'safety_score', 'safety_index'
    ]

    for col in feature_columns:
        if col not in df.columns:
            df[col] = 0

    X = df[feature_columns].copy()
    y = df['attrition_flag'].astype(int)

    model, (X_train, X_test, y_train, y_test) = train_model(X, y, model_path=MODEL_PATH)
    pred = model.predict(X_test)
    metrics = evaluate_model(y_test, pred)

    print('Training rows:', len(X_train))
    print('Test rows:', len(X_test))
    print('Model saved at:', MODEL_PATH)
    print('Accuracy:', round(metrics['accuracy'], 4))
    print('Precision:', round(metrics['precision'], 4))
    print('Recall:', round(metrics['recall'], 4))
    print('F1:', round(metrics['f1'], 4))
    print('Confusion matrix:', metrics['confusion_matrix'])


if __name__ == '__main__':
    main()
