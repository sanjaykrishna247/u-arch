"""Seed the database with realistic Indian infrastructure assets."""

from __future__ import annotations

import random
import sys
import os

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from app.core.database import Base, engine, SessionLocal
from app.models.asset import Asset
from app.models.metric import Metric
from app.services.health_service import create_metric


SAMPLE_ASSETS = [
    {
        "name": "Bandra-Worli Sea Link",
        "type": "Bridge",
        "location": "Bandra West, Mumbai",
        "population_impact": 9,
        "repair_cost": 4_500_000,
    },
    {
        "name": "Powai Water Pump Station",
        "type": "Water Pump",
        "location": "Powai Lake Complex, Zone B",
        "population_impact": 8,
        "repair_cost": 1_200_000,
    },
    {
        "name": "Andheri Grid Transformer T5",
        "type": "Transformer",
        "location": "Andheri East Substation",
        "population_impact": 7,
        "repair_cost": 2_800_000,
    },
    {
        "name": "Eastern Express Highway Flyover",
        "type": "Bridge",
        "location": "Sion-Panvel Highway Junction",
        "population_impact": 8,
        "repair_cost": 6_200_000,
    },
    {
        "name": "Thane Water Treatment Plant",
        "type": "Water Pump",
        "location": "Thane Municipal, Sector 14",
        "population_impact": 9,
        "repair_cost": 3_500_000,
    },
    {
        "name": "Dadar Power Distribution Hub",
        "type": "Transformer",
        "location": "Dadar TT Circle, Central",
        "population_impact": 6,
        "repair_cost": 1_800_000,
    },
    {
        "name": "Versova Stormwater Drain",
        "type": "Water Pump",
        "location": "Versova Beach Road",
        "population_impact": 7,
        "repair_cost": 950_000,
    },
    {
        "name": "Goregaon-Mulund Link Road Bridge",
        "type": "Bridge",
        "location": "GMLR Junction, Goregaon",
        "population_impact": 8,
        "repair_cost": 7_800_000,
    },
    {
        "name": "Tansa Dam Reservoir",
        "type": "Dam",
        "location": "Tansa, Thane District",
        "population_impact": 10,
        "repair_cost": 12_000_000,
    },
    {
        "name": "Bandra Smart Grid Node",
        "type": "Transformer",
        "location": "BKC Commercial Zone",
        "population_impact": 4,
        "repair_cost": 450_000,
    },
]


# Controlled metric scenarios for varied risk levels
METRIC_SCENARIOS = [
    # Asset 0: Critical bridge - high temp, high vibration
    [
        {"temperature": 92.4, "load": 88.1, "vibration": 52.3},
        {"temperature": 95.1, "load": 85.7, "vibration": 49.8},
        {"temperature": 89.6, "load": 91.3, "vibration": 55.1},
        {"temperature": 97.2, "load": 86.9, "vibration": 48.7},
        {"temperature": 101.3, "load": 89.4, "vibration": 53.6},
        {"temperature": 98.7, "load": 92.1, "vibration": 56.2},
    ],
    # Asset 1: Medium risk pump - moderate readings
    [
        {"temperature": 68.3, "load": 72.5, "vibration": 38.1},
        {"temperature": 71.2, "load": 69.8, "vibration": 35.4},
        {"temperature": 65.9, "load": 74.1, "vibration": 41.7},
        {"temperature": 73.4, "load": 71.3, "vibration": 36.9},
        {"temperature": 69.8, "load": 76.5, "vibration": 39.3},
        {"temperature": 72.1, "load": 73.8, "vibration": 37.6},
    ],
    # Asset 2: High risk transformer - overloaded
    [
        {"temperature": 85.6, "load": 94.2, "vibration": 44.1},
        {"temperature": 88.3, "load": 91.7, "vibration": 42.5},
        {"temperature": 82.1, "load": 96.8, "vibration": 47.3},
        {"temperature": 90.4, "load": 93.5, "vibration": 45.8},
        {"temperature": 87.9, "load": 95.1, "vibration": 43.6},
        {"temperature": 91.2, "load": 97.3, "vibration": 46.9},
    ],
    # Asset 3: Critical flyover - worst condition
    [
        {"temperature": 105.2, "load": 95.8, "vibration": 62.1},
        {"temperature": 102.7, "load": 93.4, "vibration": 58.7},
        {"temperature": 108.1, "load": 97.2, "vibration": 65.3},
        {"temperature": 103.9, "load": 94.6, "vibration": 60.8},
        {"temperature": 110.3, "load": 98.1, "vibration": 63.5},
        {"temperature": 107.6, "load": 96.3, "vibration": 61.9},
    ],
    # Asset 4: Healthy pump
    [
        {"temperature": 42.1, "load": 38.5, "vibration": 12.3},
        {"temperature": 44.3, "load": 41.2, "vibration": 14.1},
        {"temperature": 40.8, "load": 36.9, "vibration": 11.8},
        {"temperature": 43.6, "load": 39.7, "vibration": 13.5},
        {"temperature": 41.5, "load": 37.8, "vibration": 12.9},
        {"temperature": 45.2, "load": 40.3, "vibration": 14.7},
    ],
    # Asset 5: Warning transformer
    [
        {"temperature": 62.4, "load": 65.8, "vibration": 28.3},
        {"temperature": 59.7, "load": 68.1, "vibration": 31.5},
        {"temperature": 64.1, "load": 63.4, "vibration": 26.8},
        {"temperature": 61.8, "load": 66.9, "vibration": 29.7},
        {"temperature": 63.5, "load": 64.7, "vibration": 27.4},
        {"temperature": 60.9, "load": 67.3, "vibration": 30.2},
    ],
    # Asset 6: Healthy drain pump
    [
        {"temperature": 38.7, "load": 32.4, "vibration": 8.9},
        {"temperature": 40.1, "load": 34.8, "vibration": 10.2},
        {"temperature": 37.5, "load": 31.1, "vibration": 9.4},
        {"temperature": 39.3, "load": 33.6, "vibration": 9.8},
        {"temperature": 41.2, "load": 35.2, "vibration": 10.6},
        {"temperature": 38.1, "load": 30.8, "vibration": 8.5},
    ],
    # Asset 7: Medium risk bridge
    [
        {"temperature": 72.8, "load": 78.3, "vibration": 36.5},
        {"temperature": 75.4, "load": 76.1, "vibration": 34.8},
        {"temperature": 70.9, "load": 80.7, "vibration": 38.2},
        {"temperature": 74.1, "load": 77.5, "vibration": 35.9},
        {"temperature": 73.6, "load": 79.8, "vibration": 37.1},
        {"temperature": 76.2, "load": 81.4, "vibration": 39.3},
    ],
    # Asset 8: Critical dam - high load, moderate temp
    [
        {"temperature": 78.5, "load": 89.2, "vibration": 41.5},
        {"temperature": 82.1, "load": 91.8, "vibration": 44.2},
        {"temperature": 76.3, "load": 87.6, "vibration": 39.8},
        {"temperature": 84.7, "load": 93.4, "vibration": 46.1},
        {"temperature": 80.9, "load": 90.5, "vibration": 42.7},
        {"temperature": 83.2, "load": 92.1, "vibration": 45.3},
    ],
    # Asset 9: New healthy smart grid transformer
    [
        {"temperature": 40.2, "load": 35.6, "vibration": 10.5},
        {"temperature": 42.1, "load": 38.4, "vibration": 11.2},
        {"temperature": 39.5, "load": 34.2, "vibration": 9.8},
        {"temperature": 41.6, "load": 37.1, "vibration": 10.9},
        {"temperature": 40.8, "load": 36.5, "vibration": 10.1},
        {"temperature": 43.4, "load": 39.2, "vibration": 11.7},
    ],
]


def seed():
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    # Clear existing data for fresh seed
    db.query(Metric).delete()
    db.query(Asset).delete()
    db.commit()

    for idx, data in enumerate(SAMPLE_ASSETS):
        asset = Asset(**data)
        db.add(asset)
        db.commit()
        db.refresh(asset)

        # Use controlled metrics for realistic varied readings
        scenarios = METRIC_SCENARIOS[idx] if idx < len(METRIC_SCENARIOS) else METRIC_SCENARIOS[0]
        for reading in scenarios:
            create_metric(
                db,
                asset,
                temperature=reading["temperature"],
                load=reading["load"],
                vibration=reading["vibration"],
            )

    print(f"✅ Seeded {len(SAMPLE_ASSETS)} assets with realistic metrics.")
    db.close()


if __name__ == "__main__":
    seed()
