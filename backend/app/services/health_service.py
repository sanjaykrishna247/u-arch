"""Health computation service."""

from __future__ import annotations

from sqlalchemy.orm import Session

from app.models.asset import Asset
from app.models.metric import Metric
from app.utils.scoring import compute_health_score, compute_risk_score


def create_metric(
    db: Session,
    asset: Asset,
    temperature: float,
    load: float,
    vibration: float,
) -> Metric:
    """Compute scores and persist a new Metric row."""
    health = compute_health_score(temperature, load, vibration)
    risk = compute_risk_score(health, asset.population_impact, asset.repair_cost)

    metric = Metric(
        asset_id=asset.id,
        temperature=temperature,
        load=load,
        vibration=vibration,
        health_score=health,
        risk_score=risk,
    )
    db.add(metric)
    db.commit()
    db.refresh(metric)
    return metric
