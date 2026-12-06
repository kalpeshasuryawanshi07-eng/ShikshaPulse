def classify_quality(score):
    if score >= 75:
        return 'Good'
    if score >= 50:
        return 'Moderate'
    return 'Critical'
