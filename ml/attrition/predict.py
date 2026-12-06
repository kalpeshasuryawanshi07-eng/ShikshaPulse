def predict_risk(model, features):
    """Placeholder inference interface."""
    return model.predict(features) if hasattr(model, 'predict') else []
