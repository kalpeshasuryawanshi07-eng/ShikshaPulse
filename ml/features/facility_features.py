import pandas as pd


def compute_facility_features(df: pd.DataFrame) -> pd.DataFrame:
    data = df.copy()
    facility_score_cols = [
        'building_status', 'total_class_rooms', 'classrooms_in_good_condition',
        'electricity_availability', 'library_availability', 'playground_available',
        'boundary_wall', 'total_boys_toilet', 'total_girls_toilet'
    ]

    facility_row = data[facility_score_cols].fillna(0).astype(float)
    data['facility_score'] = facility_row.mean(axis=1) * 10
    data['facility_readiness'] = data['facility_score'] / 10
    return data
