"""Asset & dashboard API routes."""

from __future__ import annotations

import random

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import desc
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.models.asset import Asset
from app.models.metric import Metric
from app.schemas.asset import (
    AssetCreate,
    AssetOut,
    DashboardSummary,
    MetricOut,
    RankedAsset,
)
from app.services.health_service import create_metric
from app.services.risk_service import get_dashboard_summary, get_ranked_assets

router = APIRouter()


# ── Helpers ──────────────────────────────────────────────────────────
def _asset_to_response(asset: Asset, db: Session) -> dict:
    latest = (
        db.query(Metric)
        .filter(Metric.asset_id == asset.id)
        .order_by(desc(Metric.id))
        .first()
    )
    data = {
        "id": asset.id,
        "name": asset.name,
        "type": asset.type,
        "location": asset.location,
        "population_impact": asset.population_impact,
        "repair_cost": asset.repair_cost,
        "created_at": asset.created_at,
        "latest_metric": None,
    }
    if latest:
        data["latest_metric"] = {
            "id": latest.id,
            "asset_id": latest.asset_id,
            "temperature": latest.temperature,
            "load": latest.load,
            "vibration": latest.vibration,
            "health_score": latest.health_score,
            "risk_score": latest.risk_score,
            "created_at": latest.created_at,
        }
    return data


# ── CRUD ─────────────────────────────────────────────────────────────
@router.get("/assets", response_model=list[AssetOut])
def list_assets(db: Session = Depends(get_db)):
    assets = db.query(Asset).all()
    return [_asset_to_response(a, db) for a in assets]


@router.post("/assets", response_model=AssetOut, status_code=201)
def create_asset(payload: AssetCreate, db: Session = Depends(get_db)):
    asset = Asset(**payload.model_dump())
    db.add(asset)
    db.commit()
    db.refresh(asset)

    # Seed an initial metric with normal values
    create_metric(
        db,
        asset,
        temperature=round(random.uniform(40, 60), 1),
        load=round(random.uniform(30, 55), 1),
        vibration=round(random.uniform(5, 20), 1),
    )
    return _asset_to_response(asset, db)


@router.get("/assets/{asset_id}", response_model=AssetOut)
def get_asset(asset_id: str, db: Session = Depends(get_db)):
    asset = db.query(Asset).filter(Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    return _asset_to_response(asset, db)


# ── Metrics ──────────────────────────────────────────────────────────
@router.get("/assets/{asset_id}/metrics", response_model=list[MetricOut])
def list_metrics(asset_id: str, db: Session = Depends(get_db)):
    asset = db.query(Asset).filter(Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")
    metrics = (
        db.query(Metric)
        .filter(Metric.asset_id == asset_id)
        .order_by(Metric.created_at)
        .all()
    )
    return metrics


# ── Simulate Anomaly ─────────────────────────────────────────────────
@router.post("/assets/{asset_id}/simulate-anomaly", response_model=MetricOut)
def simulate_anomaly(asset_id: str, db: Session = Depends(get_db)):
    asset = db.query(Asset).filter(Asset.id == asset_id).first()
    if not asset:
        raise HTTPException(status_code=404, detail="Asset not found")

    metric = create_metric(
        db,
        asset,
        temperature=round(random.uniform(90, 120), 1),
        load=round(random.uniform(75, 100), 1),
        vibration=round(random.uniform(40, 80), 1),
    )
    return metric


# ── Dashboard ────────────────────────────────────────────────────────
@router.get("/dashboard/summary", response_model=DashboardSummary)
def dashboard_summary(db: Session = Depends(get_db)):
    return get_dashboard_summary(db)


@router.get("/dashboard/ranking", response_model=list[RankedAsset])
def dashboard_ranking(db: Session = Depends(get_db)):
    return get_ranked_assets(db)
