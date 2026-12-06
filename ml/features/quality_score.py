def compute_quality_score(df):
    return df.assign(quality_score=(df.get('facility_score', 0) + df.get('teacher_shortage', 0)) / 2)
