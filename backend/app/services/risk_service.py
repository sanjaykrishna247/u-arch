"""Risk aggregation service for dashboard views."""

from __future__ import annotations

from sqlalchemy import desc, func
from sqlalchemy.orm import Session

from app.models.asset import Asset
from app.models.metric import Metric


def get_latest_metrics_subquery(db: Session):
    """Subquery returning the latest metric id per asset."""
    return (
        db.query(func.max(Metric.id).label("max_id"))
        .group_by(Metric.asset_id)
        .subquery()
    )


def get_ranked_assets(db: Session) -> list[dict]:
    """Return assets sorted by risk_score descending (using latest metric)."""
    sub = get_latest_metrics_subquery(db)
    rows = (
        db.query(Asset, Metric)
        .join(Metric, Metric.asset_id == Asset.id)
        .filter(Metric.id == sub.c.max_id)
        .order_by(desc(Metric.risk_score))
        .all()
    )
    results = []
    for asset, metric in rows:
        results.append(
            {
                "id": asset.id,
                "name": asset.name,
                "type": asset.type,
                "location": asset.location,
                "health_score": metric.health_score,
                "risk_score": metric.risk_score,
                "population_impact": asset.population_impact,
                "repair_cost": asset.repair_cost,
            }
        )
    return results


def get_dashboard_summary(db: Session) -> dict:
    """Aggregate stats for the dashboard summary cards."""
    ranked = get_ranked_assets(db)
    total = len(ranked)
    critical = sum(1 for a in ranked if a["risk_score"] >= 50)
    avg_risk = round(sum(a["risk_score"] for a in ranked) / total, 2) if total else 0.0
    highest = ranked[0] if ranked else None

    # Build highest-risk asset response
    highest_asset = None
    if highest:
        asset_obj = db.query(Asset).filter(Asset.id == highest["id"]).first()
        latest_metric = (
            db.query(Metric)
            .filter(Metric.asset_id == highest["id"])
            .order_by(desc(Metric.id))
            .first()
        )
        if asset_obj:
            highest_asset = {
                "id": asset_obj.id,
                "name": asset_obj.name,
                "type": asset_obj.type,
                "location": asset_obj.location,
                "population_impact": asset_obj.population_impact,
                "repair_cost": asset_obj.repair_cost,
                "created_at": asset_obj.created_at,
                "latest_metric": {
                    "id": latest_metric.id,
                    "asset_id": latest_metric.asset_id,
                    "temperature": latest_metric.temperature,
                    "load": latest_metric.load,
                    "vibration": latest_metric.vibration,
                    "health_score": latest_metric.health_score,
                    "risk_score": latest_metric.risk_score,
                    "created_at": latest_metric.created_at,
                } if latest_metric else None,
            }

    return {
        "total_assets": total,
        "critical_assets": critical,
        "avg_risk": avg_risk,
        "highest_risk_asset": highest_asset,
    }
