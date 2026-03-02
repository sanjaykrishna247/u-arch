from __future__ import annotations

from datetime import datetime

from pydantic import BaseModel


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
