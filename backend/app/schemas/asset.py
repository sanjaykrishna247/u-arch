from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel, Field


# ── Request ──────────────────────────────────────────────────────────
class AssetCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=255)
    type: str = Field(..., min_length=1, max_length=100)
    location: str = Field(..., min_length=1, max_length=255)
    population_impact: int = Field(default=1, ge=1, le=10)
    repair_cost: float = Field(default=0.0, ge=0)


# ── Response ─────────────────────────────────────────────────────────
class MetricOut(BaseModel):
    id: int
    asset_id: str
    temperature: float
    load: float
    vibration: float
    health_score: float
    risk_score: float
    created_at: datetime

    model_config = {"from_attributes": True}


class AssetOut(BaseModel):
    id: str
    name: str
    type: str
    location: str
    population_impact: int
    repair_cost: float
    created_at: datetime
    latest_metric: MetricOut | None = None

    model_config = {"from_attributes": True}


# ── Dashboard ────────────────────────────────────────────────────────
class DashboardSummary(BaseModel):
    total_assets: int
    critical_assets: int
    avg_risk: float
    highest_risk_asset: AssetOut | None = None


class RankedAsset(BaseModel):
    id: str
    name: str
    type: str
    location: str
    health_score: float
    risk_score: float
    population_impact: int
    repair_cost: float
