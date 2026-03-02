export interface Metric {
    id: number;
    asset_id: string;
    temperature: number;
    load: number;
    vibration: number;
    health_score: number;
    risk_score: number;
    created_at: string;
}

export interface Asset {
    id: string;
    name: string;
    type: string;
    location: string;
    population_impact: number;
    repair_cost: number;
    created_at: string;
    latest_metric: Metric | null;
}

export interface DashboardSummary {
    total_assets: number;
    critical_assets: number;
    avg_risk: number;
    highest_risk_asset: Asset | null;
}

export interface RankedAsset {
    id: string;
    name: string;
    type: string;
    location: string;
    health_score: number;
    risk_score: number;
    population_impact: number;
    repair_cost: number;
}

export interface ChatResponse {
    response: string;
}
