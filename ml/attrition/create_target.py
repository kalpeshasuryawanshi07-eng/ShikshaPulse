import pandas as pd


def create_attrition_target(df: pd.DataFrame) -> pd.DataFrame:
    data = df.copy()
    if 'enrolment_change' not in data.columns:
        data['enrolment_change'] = data.get('total_students_y', 0) - data.get('total_students_x', 0)

    # Proxy label: schools with major enrollment decline or teacher shortage risk are considered at risk.
    data['attrition_flag'] = (
        (data['enrolment_change'] < -10)
        | (data.get('teacher_gap_rate', 0) > 0.4)
        | (data.get('facility_score', 0) < 50)
    ).astype(int)
    return data
