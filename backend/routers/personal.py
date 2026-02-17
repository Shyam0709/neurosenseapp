from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from fastapi.responses import StreamingResponse
from datetime import datetime
import random
import json
import sys
from pathlib import Path

# Add parent directory to path for imports
sys.path.append(str(Path(__file__).parent.parent))

from auth import verify_token, require_role
from models import LiveMonitoringStart, RecordedEEGUpload
from ai_modules.sleep_stage_model import classify_sleep_stage, generate_timeline_data, calculate_sleep_quality_score
from ai_modules.disorder_detection_model import detect_disorders, analyze_uploaded_eeg, flatten_disorder_severity, MAIN_TOPICS
from report_generator import generate_personal_report

router = APIRouter()

# Demo in-memory session state (resets when backend restarts).
PERSONAL_SESSIONS = {}

@router.post("/live-monitoring/start")
def start_live_monitoring(
    request: LiveMonitoringStart,
    user: dict = Depends(require_role(["personal"]))
):
    """Start live monitoring session"""
    session_id = f"p_{random.randint(100000, 999999)}"
    k = 2 if random.random() < 0.55 else 1
    active_main = random.sample(MAIN_TOPICS, k=k)
    PERSONAL_SESSIONS[session_id] = {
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
    user: dict = Depends(require_role(["personal"]))
):
    """Get live monitoring data (simulated real-time)"""
    # Simulate EEG data
    eeg_data = [random.uniform(-100, 100) for _ in range(electrode_count * 100)]
    
    # Classify sleep stages
    sleep_stages = classify_sleep_stage(eeg_data, electrode_count)
    
    # Detect disorders
    active_main = None
    if session_id and session_id in PERSONAL_SESSIONS:
        active_main = PERSONAL_SESSIONS[session_id].get("active_main")
    disorders = detect_disorders(eeg_data, electrode_count, active_main=active_main)
    disorders_summary = flatten_disorder_severity(disorders)
    
    # Calculate sleep quality score
    sleep_score = calculate_sleep_quality_score(sleep_stages, disorders_summary)
    
    # Generate timeline
    timeline = generate_timeline_data(90)
    
    return {
        "sleep_stages": sleep_stages,
        "disorders": disorders,
        "disorders_summary": disorders_summary,
        "sleep_score": sleep_score,
        "timeline": timeline,
        "timestamp": datetime.now().isoformat()
    }

@router.post("/live-monitoring/stop")
def stop_live_monitoring(user: dict = Depends(require_role(["personal"]))):
    """Stop live monitoring session"""
    return {"message": "Monitoring stopped"}

@router.post("/recorded-eeg/analyze")
async def analyze_recorded_eeg(
    file: UploadFile = File(...),
    electrode_count: int = Form(8),
    user: dict = Depends(require_role(["personal"]))
):
    """Analyze uploaded EEG file"""
    # Read file (simulated)
    file_data = await file.read()
    
    # Analyze
    disorders = analyze_uploaded_eeg(file_data, electrode_count)
    
    return {
        "disorders": disorders,
        "timestamp": datetime.now().isoformat(),
        "filename": file.filename
    }

@router.get("/recorded-eeg/report")
def download_recorded_eeg_report(
    electrode_count: int,
    disorders: str,  # JSON string
    user: dict = Depends(require_role(["personal"]))
):
    """Download PDF report for recorded EEG"""
    disorders_dict = json.loads(disorders)
    
    # Generate report
    report_buffer = generate_personal_report(
        patient_name=user["username"],
        electrode_count=electrode_count,
        sleep_stages={"rem": 0, "deep": 0, "light": 0},
        disorders=disorders_dict,
        sleep_score=0,
        timestamp=datetime.now().isoformat()
    )
    
    return StreamingResponse(
        report_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=report_{user['username']}.pdf"}
    )

@router.get("/live-monitoring/report")
def download_live_monitoring_report(
    electrode_count: int,
    sleep_stages: str,  # JSON string
    disorders: str,  # JSON string
    sleep_score: float,
    user: dict = Depends(require_role(["personal"]))
):
    """Download PDF report for live monitoring"""
    sleep_stages_dict = json.loads(sleep_stages)
    disorders_dict = json.loads(disorders)
    
    # Generate report
    report_buffer = generate_personal_report(
        patient_name=user["username"],
        electrode_count=electrode_count,
        sleep_stages=sleep_stages_dict,
        disorders=disorders_dict,
        sleep_score=sleep_score,
        timestamp=datetime.now().isoformat()
    )
    
    return StreamingResponse(
        report_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=report_{user['username']}.pdf"}
    )
