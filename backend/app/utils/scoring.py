"""Health and risk scoring utilities."""

from __future__ import annotations


def clamp(value: float, lo: float = 0.0, hi: float = 100.0) -> float:
    return max(lo, min(hi, value))


def compute_health_score(
    temperature: float, load: float, vibration: float
) -> float:
    """Weighted health score based on sensor readings.
    
    Uses softer scaling to produce mid-range values (20-85) instead of 0/100 extremes.
    """
    # Softer curves: map real sensor ranges to 0-100 health
    # Temperature: 30°C (healthy) → 120°C (critical)  
    temp_score = max(0, 100 - ((temperature - 30) / 90) * 100)
    # Load: 0% (idle) → 100% (max capacity)
    load_score = max(0, 100 - (load / 100) * 100)
    # Vibration: 0 Hz (calm) → 70 Hz (dangerous)
    vib_score = max(0, 100 - (vibration / 70) * 100)

    health = (0.4 * temp_score) + (0.3 * load_score) + (0.3 * vib_score)
    return round(clamp(health, 5.0, 95.0), 1)


def compute_risk_score(
    health_score: float,
    population_impact: int,
    repair_cost: float,
) -> float:
    """Risk score incorporating health severity, population impact, and cost."""
    health_severity = 100 - health_score
    # Softer cost factor for ₹ Lakhs range (100K - 10M)
    cost_factor = min(100, (repair_cost / 5_000_000) * 50)
    risk = (
        (health_severity * 0.55)
        + (population_impact * 4.5 * 0.25)
        + (cost_factor * 0.20)
    )
    return round(clamp(risk, 8.0, 92.0), 1)
