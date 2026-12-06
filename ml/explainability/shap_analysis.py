def explain_model(model, X):
    """Placeholder explainability adapter for SHAP-based analysis."""
    return {'model': type(model).__name__, 'sample_shape': X.shape}
