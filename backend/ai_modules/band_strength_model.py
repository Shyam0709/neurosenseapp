import random
from typing import Dict, List

def calculate_band_strengths(eeg_data: List[float], electrode_count: int) -> Dict[str, float]:
    """
    Calculate EEG band strengths.
    Returns normalized values (0-1) for each frequency band.
    """
    # Simulate realistic EEG band strengths
    # During sleep: Delta and Theta are stronger, Alpha/Beta weaker
    bands = {
        "delta": round(random.uniform(0.4, 0.7), 3),  # 0.5-4 Hz - Deep sleep
        "theta": round(random.uniform(0.3, 0.6), 3),  # 4-8 Hz - Light sleep
        "alpha": round(random.uniform(0.2, 0.5), 3),  # 8-13 Hz - Relaxed wakefulness
        "beta": round(random.uniform(0.1, 0.4), 3)   # 13-30 Hz - Active wakefulness
    }
    
    return bands
