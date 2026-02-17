from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from datetime import datetime
import random
import json
import sys
from pathlib import Path

# Add parent directory to path for imports
sys.path.append(str(Path(__file__).parent.parent))

from auth import verify_token, require_role
from models import LiveMonitoringStart
from ai_modules.disorder_detection_model import detect_disorders, MAIN_TOPICS
from ai_modules.band_strength_model import calculate_band_strengths
from report_generator import generate_hospital_report

router = APIRouter()

# Demo in-memory session state (resets when backend restarts).
HOSPITAL_SESSIONS = {}

@router.post("/live-monitoring/start")
def start_live_monitoring(
    request: LiveMonitoringStart,
    user: dict = Depends(require_role(["hospital"]))
):
    """Start live monitoring session"""
    session_id = f"h_{random.randint(100000, 999999)}"
    k = 2 if random.random() < 0.55 else 1
    active_main = random.sample(MAIN_TOPICS, k=k)
    HOSPITAL_SESSIONS[session_id] = {
        "active_main": active_main,
        "electrode_count": request.electrode_count,
        "started_at": datetime.now().isoformat(),
    }
    return {
        "message": "Monitoring started",
        "electrode_count": request.electrode_count,
        "session_id": session_id,
        "active_main": active_main,
    }

@router.get("/live-monitoring/data")
def get_live_monitoring_data(
    electrode_count: int,
    session_id: str | None = None,
    user: dict = Depends(require_role(["hospital"]))
):
    """Get live monitoring data"""
    # Simulate EEG data
    eeg_data = [random.uniform(-100, 100) for _ in range(electrode_count * 100)]
    
    # Detect disorders
    active_main = None
    if session_id and session_id in HOSPITAL_SESSIONS:
        active_main = HOSPITAL_SESSIONS[session_id].get("active_main")
    disorders = detect_disorders(eeg_data, electrode_count, active_main=active_main)
    
    # Calculate band strengths
    band_strengths = calculate_band_strengths(eeg_data, electrode_count)
    
    return {
        "disorders": disorders,
        "band_strengths": band_strengths,
        "timestamp": datetime.now().isoformat()
    }

@router.post("/live-monitoring/stop")
def stop_live_monitoring(user: dict = Depends(require_role(["hospital"]))):
    """Stop live monitoring session"""
    return {"message": "Monitoring stopped"}

@router.get("/live-monitoring/report")
def download_medical_report(
    electrode_count: int,
    disorders: str,  # JSON string
    band_strengths: str,  # JSON string
    user: dict = Depends(require_role(["hospital"]))
):
    """Download medical PDF report"""
    disorders_dict = json.loads(disorders)
    band_strengths_dict = json.loads(band_strengths)
    
    # Generate report
    report_buffer = generate_hospital_report(
        patient_name=user["username"],
        electrode_count=electrode_count,
        disorders=disorders_dict,
        band_strengths=band_strengths_dict,
        timestamp=datetime.now().isoformat()
    )
    
    return StreamingResponse(
        report_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=medical_report_{user['username']}.pdf"}
    )
