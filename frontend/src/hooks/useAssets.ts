import { useEffect, useState, useCallback } from 'react';
import api from '../api/axios';
import type { Asset, DashboardSummary, RankedAsset, Metric } from '../types/asset';

export function useAssets() {
    const [assets, setAssets] = useState<Asset[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const fetchAssets = useCallback(async () => {
        try {
            setLoading(true);
            const { data } = await api.get<Asset[]>('/assets');
            setAssets(data);
            setError(null);
        } catch (err: unknown) {
            setError(err instanceof Error ? err.message : 'Failed to fetch assets');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchAssets(); }, [fetchAssets]);

    return { assets, loading, error, refetch: fetchAssets };
}

export function useDashboardSummary() {
    const [summary, setSummary] = useState<DashboardSummary | null>(null);
    const [loading, setLoading] = useState(true);

    const fetchSummary = useCallback(async () => {
        try {
            setLoading(true);
            const { data } = await api.get<DashboardSummary>('/dashboard/summary');
            setSummary(data);
        } catch {
            // silent
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchSummary(); }, [fetchSummary]);

    return { summary, loading, refetch: fetchSummary };
}

export function useRanking() {
    const [ranking, setRanking] = useState<RankedAsset[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchRanking = useCallback(async () => {
        try {
            setLoading(true);
            const { data } = await api.get<RankedAsset[]>('/dashboard/ranking');
            setRanking(data);
        } catch {
            // silent
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { fetchRanking(); }, [fetchRanking]);

    return { ranking, loading, refetch: fetchRanking };
}

export function useAssetMetrics(assetId: string) {
    const [metrics, setMetrics] = useState<Metric[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchMetrics = useCallback(async () => {
        try {
            setLoading(true);
            const { data } = await api.get<Metric[]>(`/assets/${assetId}/metrics`);
            setMetrics(data);
        } catch {
            // silent
        } finally {
            setLoading(false);
        }
    }, [assetId]);

    useEffect(() => { fetchMetrics(); }, [fetchMetrics]);

    return { metrics, loading, refetch: fetchMetrics };
}

export async function simulateAnomaly(assetId: string): Promise<Metric> {
    const { data } = await api.post<Metric>(`/assets/${assetId}/simulate-anomaly`);
    return data;
}
