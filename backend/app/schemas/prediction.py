from pydantic import BaseModel


class PredictionRequest(BaseModel):
    school_id: str
    teacher_shortage: float | None = None
    facility_score: float | None = None
    retaining_students: float | None = None


class PredictionResponse(BaseModel):
    risk_level: str
    probability: float
