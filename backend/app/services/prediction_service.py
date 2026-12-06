def estimate_risk(teacher_shortage: float = 0.0, facility_score: float = 0.0, retaining_students: float = 0.0) -> dict:
    risk_score = (
        (teacher_shortage * 0.5)
        + ((100 - facility_score) * 0.3)
        + ((100 - retaining_students) * 0.2)
    )

    if risk_score >= 60:
        risk_level = 'High'
    elif risk_score >= 40:
        risk_level = 'Medium'
    else:
        risk_level = 'Low'

    return {
        'risk_level': risk_level,
        'probability': round(min(risk_score / 100, 1.0), 3)
    }
