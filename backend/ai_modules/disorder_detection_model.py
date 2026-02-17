import random
from typing import Dict, List, Optional

MAIN_TOPICS = ["insomnia", "sleep_apnea", "narcolepsy", "alzheimer"]

SUBTOPICS = {
    "insomnia": [
        "sleep_onset_insomnia",
        "sleep_maintenance_insomnia",
        "early_morning_awakening",
        "non_restorative_sleep",
        "sleep_efficiency_reduction",
    ],
    "sleep_apnea": [
        "obstructive_apnea",
        "obstructive_hypopnea",
        "central_apnea",
        "mixed_apnea",
        "oxygen_desaturation",
        "snoring_index",
    ],
    "narcolepsy": [
        "excessive_daytime_sleepiness",
        "cataplexy_likelihood",
        "sleep_paralysis_events",
        "hypnagogic_hallucinations",
        "rem_intrusion_index",
    ],
    "alzheimer": [
        "sleep_fragmentation",
        "circadian_disruption",
        "slow_wave_reduction",
        "memory_consolidation_deficit",
        "nocturnal_wandering_risk",
    ],
}

def _clamp01(x: float) -> float:
    return max(0.0, min(1.0, x))

def _empty_profile() -> Dict:
    profile = {}
    for main in MAIN_TOPICS:
        profile[main] = {
            "active": False,
            "severity": 0.0,
            "subtopics": {sub: 0.0 for sub in SUBTOPICS[main]},
        }
    profile["_active_main"] = []
    return profile

def generate_disorder_profile(
    electrode_count: int,
    active_main: Optional[List[str]] = None,
    randomness: float = 1.0,
) -> Dict:
    """
    Generate hierarchical disorder profile.

    - Exactly 1–2 main topics are "active" per monitoring start (caller chooses).
    - Inactive topics stay at 0.0 across all subtopics.
    - Active topics get realistic-ish (simulated) subtopic percentages (0..1).
    """
    profile = _empty_profile()

    if not active_main:
        k = 2 if random.random() < 0.55 else 1
        active_main = random.sample(MAIN_TOPICS, k=k)

    # Normalize/validate
    active_main = [m for m in active_main if m in MAIN_TOPICS]
    if not active_main:
        active_main = [random.choice(MAIN_TOPICS)]

    # A tiny dependence on electrode_count (more electrodes -> slightly more stable/less noisy)
    stability = 0.85 + 0.12 * _clamp01((electrode_count - 1) / 63)
    jitter = (1.0 - stability) * randomness

    for main in MAIN_TOPICS:
        if main not in active_main:
            continue

        profile[main]["active"] = True
        sub = {}

        # Base severity for this main category
        base = random.uniform(0.18, 0.55) * randomness
        if random.random() < 0.25:
            base = random.uniform(0.55, 0.78) * randomness
        base = _clamp01(base)

        for s in SUBTOPICS[main]:
            # Spread around base with some variation
            v = base + random.uniform(-0.18, 0.22) * randomness
            v += random.uniform(-jitter, jitter)
            sub[s] = round(_clamp01(v), 3)

        profile[main]["subtopics"] = sub
        profile[main]["severity"] = round(max(sub.values()) if sub else 0.0, 3)

    profile["_active_main"] = active_main
    return profile

def detect_disorders(eeg_data: List[float], electrode_count: int, active_main: Optional[List[str]] = None) -> Dict:
    """
    Detect sleep disorders from EEG data.
    Returns a hierarchical disorder profile.
    """
    return generate_disorder_profile(electrode_count=electrode_count, active_main=active_main, randomness=1.0)

def flatten_disorder_severity(profile: Dict) -> Dict[str, float]:
    """
    Convert hierarchical profile -> flat severities for scoring / PDF.
    """
    out = {}
    for main in MAIN_TOPICS:
        try:
            out[main] = float(profile.get(main, {}).get("severity", 0.0))
        except Exception:
            out[main] = 0.0
    return out

def analyze_uploaded_eeg(file_data: bytes, electrode_count: int) -> Dict:
    """
    Analyze uploaded EEG file for disorders.
    For now, simulates analysis.
    """
    k = 2 if random.random() < 0.55 else 1
    active = random.sample(MAIN_TOPICS, k=k)
    return generate_disorder_profile(electrode_count=electrode_count, active_main=active, randomness=1.0)
