from pydantic import BaseModel
from typing import Optional, List, Dict
from datetime import datetime

class LoginRequest(BaseModel):
    username: str
    password: str

class LoginResponse(BaseModel):
    access_token: str
    token_type: str
    role: str
    username: str

class SleepStageData(BaseModel):
    rem: float
    deep: float
    light: float

class DisorderLevels(BaseModel):
    insomnia: float
    sleep_apnea: float
    restless_legs: float
    narcolepsy: float

class BandStrengths(BaseModel):
    alpha: float
    beta: float
    theta: float
    delta: float

class SleepQualityScore(BaseModel):
    score: float
    timestamp: str

class TimelineData(BaseModel):
    timestamp: str
    stage: str  # REM, Deep, Light

class LiveMonitoringStart(BaseModel):
    electrode_count: int

class RecordedEEGUpload(BaseModel):
    electrode_count: int
    # File will be handled separately

class DreamFeatures(BaseModel):
    image_url: Optional[str] = None
    topic: str
    confidence: float
    features: Dict

class MedicalReport(BaseModel):
    patient_name: str
    electrode_count: int
    sleep_stages: SleepStageData
    disorders: DisorderLevels
    band_strengths: Optional[BandStrengths] = None
    sleep_score: Optional[float] = None
    timestamp: str
