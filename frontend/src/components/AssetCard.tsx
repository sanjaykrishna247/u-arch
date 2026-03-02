import { useNavigate } from 'react-router-dom';
import { Zap, MapPin, Thermometer, Gauge, Waves } from 'lucide-react';
import RiskBadge, { healthColor } from './RiskBadge';
import type { Asset } from '../types/asset';
import { simulateAnomaly } from '../hooks/useAssets';
import { useState } from 'react';

interface AssetCardProps {
    asset: Asset;
    onRefresh: () => void;
    onAnomalySimulated?: (name: string) => void;
}

const TYPE_BG: Record<string, string> = {
    Bridge: '#7c3aed',
    'Water Pump': '#3b82f6',
    Transformer: '#f59e0b',
};

export default function AssetCard({ asset, onRefresh, onAnomalySimulated }: AssetCardProps) {
    const navigate = useNavigate();
    const [busy, setBusy] = useState(false);
    const m = asset.latest_metric;
    const health = m?.health_score ?? 100;
    const risk = m?.risk_score ?? 0;

    const handleSim = async (e: React.MouseEvent) => {
        e.stopPropagation();
        setBusy(true);
        try {
            await simulateAnomaly(asset.id);
            onRefresh();
            onAnomalySimulated?.(asset.name);
        } finally { setBusy(false); }
    };

    return (
        <div
            className="card card-clickable anim-up"
            onClick={() => navigate(`/assets/${asset.id}`)}
            style={{ padding: 0, overflow: 'hidden' }}
        >
            {/* color bar */}
            <div style={{ height: 2, background: TYPE_BG[asset.type] || '#52525b' }} />

            <div style={{ padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                {/* header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                    <div>
                        <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{asset.name}</div>
                        <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 3, marginTop: 2 }}>
                            <MapPin size={10} /> {asset.location}
                        </div>
                    </div>
                    <RiskBadge score={risk} />
                </div>

                {/* health bar */}
                <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.66rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                        <span>Health</span>
                        <span className="mono" style={{ color: healthColor(health), fontWeight: 600 }}>{health.toFixed(0)}</span>
                    </div>
                    <div className="bar">
                        <div className="bar-fill" style={{ width: `${health}%`, background: healthColor(health) }} />
                    </div>
                </div>

                {/* sensors */}
                {m && (
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
                        {[
                            { icon: Thermometer, val: `${m.temperature.toFixed(0)}°`, color: '#ef4444' },
                            { icon: Gauge, val: `${m.load.toFixed(0)}%`, color: '#eab308' },
                            { icon: Waves, val: `${m.vibration.toFixed(0)}Hz`, color: '#3b82f6' },
                        ].map((s) => (
                            <div key={s.val} style={{ background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', padding: '6px 8px', display: 'flex', alignItems: 'center', gap: 5 }}>
                                <s.icon size={11} color={s.color} />
                                <span className="mono" style={{ fontSize: '0.72rem', fontWeight: 600 }}>{s.val}</span>
                            </div>
                        ))}
                    </div>
                )}

                {/* footer */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.66rem', color: 'var(--text-muted)' }}>
                        Impact: {asset.population_impact}/10
                    </span>
                    <button className="btn btn-danger btn-sm" onClick={handleSim} disabled={busy}>
                        <Zap size={11} /> {busy ? '…' : 'Simulate'}
                    </button>
                </div>
            </div>
        </div>
    );
}
