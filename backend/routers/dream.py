from fastapi import APIRouter, Depends, UploadFile, File, Form
from datetime import datetime
import random
import sys
from pathlib import Path

# Add parent directory to path for imports
sys.path.append(str(Path(__file__).parent.parent))

from auth import verify_token, require_role
from models import LiveMonitoringStart
from ai_modules.dream_generator_model import (
    extract_dream_features_from_eeg,
    generate_dream_image,
    classify_dream_topic
)
from ai_modules.sleep_stage_model import classify_sleep_stage

router = APIRouter()

@router.post("/monitoring/start")
def start_dream_monitoring(
    request: LiveMonitoringStart,
    user: dict = Depends(require_role(["dream"]))
):
    """Start dream monitoring session"""
    return {
        "message": "Dream monitoring started",
        "electrode_count": request.electrode_count,
        "session_id": f"dream_session_{random.randint(1000, 9999)}"
    }

@router.get("/monitoring/data")
def get_dream_monitoring_data(
    electrode_count: int,
    user: dict = Depends(require_role(["dream"]))
):
    """Get dream monitoring data"""
    # Simulate EEG data
    eeg_data = [random.uniform(-100, 100) for _ in range(electrode_count * 100)]
    
    # Classify sleep stage
    sleep_stages = classify_sleep_stage(eeg_data, electrode_count)
    
    return {
        "sleep_stages": sleep_stages,
        "timestamp": datetime.now().isoformat()
    }

@router.post("/monitoring/stop")
def stop_dream_monitoring(
    electrode_count: int = 8,
    user: dict = Depends(require_role(["dream"]))
):
    """Stop dream monitoring and generate dream image"""
    # Simulate EEG data
    eeg_data = [random.uniform(-100, 100) for _ in range(electrode_count * 100)]
    
    # Extract dream features
    features = extract_dream_features_from_eeg(eeg_data, electrode_count)

    # Classify dream topic
    topic, confidence = classify_dream_topic(features)

    # Generate dream image (topic-themed for clearer visuals)
    dream_image = generate_dream_image(features, topic=topic)
    
    return {
        "dream_image": dream_image,
        "topic": topic,
        "confidence": confidence,
        "features": features,
        "timestamp": datetime.now().isoformat()
    }

@router.post("/recorded-eeg/analyze")
async def analyze_recorded_eeg_for_dream_upload(
    file: UploadFile = File(...),
    electrode_count: int = Form(...),
    user: dict = Depends(require_role(["dream"]))
):
    """Analyze uploaded recorded EEG and synthesize dream image (research)."""
    _ = await file.read()  # demo: not parsed yet

    eeg_data = [random.uniform(-100, 100) for _ in range(electrode_count * 100)]
    features = extract_dream_features_from_eeg(eeg_data, electrode_count)
    topic, confidence = classify_dream_topic(features)
    dream_image = generate_dream_image(features, topic=topic)

    return {
        "dream_image": dream_image,
        "topic": topic,
        "confidence": confidence,
        "features": features,
        "timestamp": datetime.now().isoformat(),
        "filename": file.filename,
    }

@router.get("/recorded-eeg/analyze")
def analyze_recorded_eeg_for_dream(
    electrode_count: int,
    user: dict = Depends(require_role(["dream"]))
):
    """Analyze recorded EEG for dream extraction"""
    # Simulate EEG data
    eeg_data = [random.uniform(-100, 100) for _ in range(electrode_count * 100)]
    
    # Extract dream features
    features = extract_dream_features_from_eeg(eeg_data, electrode_count)

    # Classify dream topic
    topic, confidence = classify_dream_topic(features)

    # Generate dream image
    dream_image = generate_dream_image(features, topic=topic)
    
    return {
        "dream_image": dream_image,
        "topic": topic,
        "confidence": confidence,
        "features": features,
        "timestamp": datetime.now().isoformat()
    }
