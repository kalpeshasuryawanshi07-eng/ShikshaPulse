from __future__ import annotations

from pathlib import Path

import pandas as pd

from ml.attrition.create_target import create_attrition_target
from ml.features.enrolment_features import compute_enrolment_features
from ml.features.facility_features import compute_facility_features
from ml.features.safety_features import compute_safety_features
from ml.features.teacher_features import compute_teacher_features

BASE_DIR = Path(__file__).resolve().parents[1]
INPUT_PATH = BASE_DIR / 'data' / 'processed' / 'final_master_clean.csv'
OUTPUT_PATH = BASE_DIR / 'data' / 'processed' / 'feature_dataset.csv'


def main() -> None:
    df = pd.read_csv(INPUT_PATH)

    df = compute_enrolment_features(df)
    df = compute_teacher_features(df)
    df = compute_facility_features(df)
    df = compute_safety_features(df)
    df = create_attrition_target(df)

    # Keep only stable, non-ID columns for modeling
    model_columns = [
        'year', 'district', 'block', 'school_category', 'school_type', 'rural_urban',
        'lowclass', 'highclass', 'management', 'teacher_count', 'male_teachers',
        'female_teachers', 'transgender_teachers', 'regular_teachers', 'contract_teachers',
        'part_time_teachers', 'trained_teachers', 'total_students_x', 'total_boys_x',
        'total_girls_x', 'total_students_y', 'total_boys_y', 'total_girls_y',
        'enrolment_change', 'enrolment_growth_rate', 'teacher_shortage', 'teacher_gap_rate',
        'facility_score', 'facility_readiness', 'safety_score', 'safety_index',
        'attrition_flag'
    ]

    for column in model_columns:
        if column not in df.columns:
            df[column] = 0

    feature_df = df[model_columns].copy()
    feature_df.to_csv(OUTPUT_PATH, index=False)

    print('Rows:', len(feature_df))
    print('Columns:', feature_df.columns.tolist())
    print('Attrition rate:', round(feature_df['attrition_flag'].mean(), 4))
    print('Saved to:', OUTPUT_PATH)


if __name__ == '__main__':
    main()
