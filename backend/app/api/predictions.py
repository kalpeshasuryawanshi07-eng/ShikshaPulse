import pickle
from pathlib import Path
from typing import Optional
import sys

import numpy as np
import pandas as pd
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, validator

# Add parent to path for imports
sys.path.insert(0, str(Path(__file__).resolve().parents[3]))
from ml.quality.data_validator import validate_prediction_input

router = APIRouter(prefix='/predictions', tags=['predictions'])

MODEL_PATH = Path(__file__).resolve().parents[3] / 'models' / 'attrition' / 'random_forest_attrition.pkl'
_model = None


def load_model():
    global _model
    if _model is None:
        if not MODEL_PATH.exists():
            raise RuntimeError(f'Model not found at {MODEL_PATH}')
        with MODEL_PATH.open('rb') as f:
            _model = pickle.load(f)
    return _model


class PredictionRequest(BaseModel):
    school_category: float
    school_type: float
    rural_urban: float
    lowclass: float
    highclass: float
    management: float
    teacher_count: float
    male_teachers: float
    female_teachers: float
    transgender_teachers: float
    regular_teachers: float
    contract_teachers: float
    part_time_teachers: float
    trained_teachers: float
    total_students_x: float
    total_boys_x: float
    total_girls_x: float
    total_students_y: float
    total_boys_y: float
    total_girls_y: float
    enrolment_change: float
    enrolment_growth_rate: float
    teacher_shortage: float
    teacher_gap_rate: float
    facility_score: float
    facility_readiness: float
    safety_score: float
    safety_index: float


class PredictionResponse(BaseModel):
    attrition_prediction: int
    probability: float
    risk_level: str
    confidence: str
    validation_passed: bool


class ValidationResponse(BaseModel):
    is_valid: bool
    message: str
    errors: list = []
    warnings: list = []


@router.post('/attrition', response_model=PredictionResponse)
def predict_attrition(request: PredictionRequest):
    """Predict school attrition risk based on school features."""
    try:
        # Validate input data
        request_dict = request.dict()
        is_valid, validation_message = validate_prediction_input(request_dict)
        
        if not is_valid:
            raise HTTPException(
                status_code=400,
                detail=f"Input validation failed: {validation_message}"
            )
        
        model = load_model()
        
        features = np.array([[
            request.school_category, request.school_type, request.rural_urban,
            request.lowclass, request.highclass, request.management,
            request.teacher_count, request.male_teachers, request.female_teachers,
            request.transgender_teachers, request.regular_teachers, request.contract_teachers,
            request.part_time_teachers, request.trained_teachers,
            request.total_students_x, request.total_boys_x, request.total_girls_x,
            request.total_students_y, request.total_boys_y, request.total_girls_y,
            request.enrolment_change, request.enrolment_growth_rate,
            request.teacher_shortage, request.teacher_gap_rate,
            request.facility_score, request.facility_readiness,
            request.safety_score, request.safety_index
        ]])
        
        prediction = model.predict(features)[0]
        probabilities = model.predict_proba(features)[0]
        probability = float(probabilities[1])
        predicted_class_probability = float(probabilities[int(prediction)])
        
        risk_level = 'High Risk' if prediction == 1 else 'Low Risk'
        
        # Determine confidence level based on probability
        if predicted_class_probability >= 0.9:
            confidence = 'Very High'
        elif predicted_class_probability >= 0.75:
            confidence = 'High'
        elif predicted_class_probability >= 0.6:
            confidence = 'Medium'
        else:
            confidence = 'Low'
        
        return PredictionResponse(
            attrition_prediction=int(prediction),
            probability=probability,
            risk_level=risk_level,
            confidence=confidence,
            validation_passed=True
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post('/validate', response_model=ValidationResponse)
def validate_input(request: PredictionRequest):
    """
    Validate prediction input without making a prediction.
    Useful for pre-flight checks before submitting prediction requests.
    """
    try:
        request_dict = request.dict()
        is_valid, validation_message = validate_prediction_input(request_dict)
        
        return ValidationResponse(
            is_valid=is_valid,
            message=validation_message,
            errors=[] if is_valid else [validation_message],
            warnings=[]
        )
    except Exception as e:
        return ValidationResponse(
            is_valid=False,
            message=f"Validation error: {str(e)}",
            errors=[str(e)],
            warnings=[]
        )

