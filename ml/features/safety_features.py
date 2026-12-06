import pandas as pd


def compute_safety_features(df: pd.DataFrame) -> pd.DataFrame:
    data = df.copy()
    safety_cols = [
        'sdmp_plan_yn', 'struct_safaud_yn', 'nonstr_safaud_yn', 'cctv_cam_yn',
        'fire_ext_yn', 'safe_sec_audit', 'teacher_displaying_photo',
        'self_cert_obtained_yn', 'sch_youth_club_yn', 'sch_eco_club_yn'
    ]
    safety_row = data[safety_cols].fillna(0).astype(float)
    data['safety_score'] = safety_row.mean(axis=1) * 10
    data['safety_index'] = data['safety_score'] / 10
    return data
