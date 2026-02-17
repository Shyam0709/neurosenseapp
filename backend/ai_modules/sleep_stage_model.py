import random
import time
from typing import Dict, List
from datetime import datetime, timedelta

def classify_sleep_stage(eeg_data: List[float], electrode_count: int) -> Dict[str, float]:
    """
    Classify sleep stage from EEG data.
    For now, simulates realistic sleep stage percentages.
    """
    # Simulate realistic sleep stage distribution
    # REM: 20-25%, Deep: 15-20%, Light: 55-65%
    rem = round(random.uniform(20, 25), 2)
    deep = round(random.uniform(15, 20), 2)
    light = round(100 - rem - deep, 2)
    
    return {
        "rem": rem,
        "deep": deep,
        "light": light
    }

def generate_timeline_data(duration_minutes: int = 90) -> List[Dict]:
    """
    Generate timeline data for sleep stages over time.
    Simulates sleep cycle progression.
    """
    timeline = []
    stages = ["Light", "Deep", "REM", "Light"]
    current_time = datetime.now()
    
    # Each cycle is approximately 90 minutes
    cycle_duration = duration_minutes / len(stages)
    
    for i, stage in enumerate(stages):
        for j in range(int(cycle_duration / 5)):  # 5-minute intervals
            timeline.append({
                "timestamp": (current_time + timedelta(minutes=i * cycle_duration + j * 5)).isoformat(),
                "stage": stage
            })
    
    return timeline

def calculate_sleep_quality_score(sleep_stages: Dict[str, float], disorders: Dict[str, float]) -> float:
    """
    Calculate overall sleep quality score (0-100).
    Higher is better.
    """
    # Base score from sleep stages
    # More REM and Deep sleep = better
    stage_score = (sleep_stages["rem"] * 0.4 + sleep_stages["deep"] * 0.6) * 2
    
    # Penalty from disorders
    disorder_penalty = sum(disorders.values()) * 10
    
    # Final score
    score = max(0, min(100, stage_score - disorder_penalty))
    
    return round(score, 2)
