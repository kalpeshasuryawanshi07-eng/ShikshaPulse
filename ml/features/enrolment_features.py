import pandas as pd


def compute_enrolment_features(df: pd.DataFrame) -> pd.DataFrame:
    data = df.copy()
    total_students_x = data.get('total_students_x', 0)
    total_students_y = data.get('total_students_y', 0)

    data['enrolment_change'] = total_students_y - total_students_x
    data['enrolment_growth_rate'] = (
        (data['enrolment_change'] / data['total_students_x'].replace(0, pd.NA)).fillna(0)
    )
    return data
