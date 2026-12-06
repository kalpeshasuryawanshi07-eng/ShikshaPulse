import pandas as pd


def compute_teacher_features(df: pd.DataFrame) -> pd.DataFrame:
    data = df.copy()
    data['teacher_shortage'] = (data.get('teacher_count', 0) - data.get('regular_teachers', 0)).clip(lower=0)
    data['teacher_gap_rate'] = (
        data['teacher_shortage'] / data['teacher_count'].replace(0, pd.NA)
    ).fillna(0)
    return data
