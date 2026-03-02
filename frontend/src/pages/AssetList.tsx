import { useNavigate } from 'react-router-dom';
import { Eye, Zap, MapPin } from 'lucide-react';
import Topbar from '../components/Topbar';
import RiskBadge, { healthColor } from '../components/RiskBadge';
import ChatWidget from '../components/ChatWidget';
import Toast from '../components/Toast';
import { useAssets, simulateAnomaly } from '../hooks/useAssets';
import { useState, useCallback } from 'react';

export default function AssetList() {
    const nav = useNavigate();
    const { assets, loading, refetch } = useAssets();
    const [toast, setToast] = useState<string | null>(null);

    const handleSim = useCallback(async (id: string, name: string) => {
        await simulateAnomaly(id); refetch(); setToast(`Anomaly → ${name}`);
    }, [refetch]);

    return (
        <div style={{ minHeight: '100vh' }}>
            <Topbar title="Asset Registry" subtitle={`${assets.length} infrastructure assets`} />
            {toast && <Toast message={toast} type="danger" onClose={() => setToast(null)} />}
            <div style={{ padding: 20 }}>
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <table className="data-table">
                        <thead><tr>{['#', 'Asset', 'Type', 'Location', 'Impact', 'Cost', 'Health', 'Risk', 'Status', ''].map(h => <th key={h}>{h}</th>)}</tr></thead>
                        <tbody>
                            {loading ? <tr><td colSpan={10} style={{ textAlign: 'center', padding: 32, color: 'var(--text-muted)' }}>Loading…</td></tr> : assets.map((a, i) => {
                                const health = a.latest_metric?.health_score ?? 100;
                                const risk = a.latest_metric?.risk_score ?? 0;
                                return (
                                    <tr key={a.id}>
                                        <td style={{ color: 'var(--text-muted)' }} className="mono">{i + 1}</td>
                                        <td style={{ fontWeight: 600 }}>{a.name}</td>
                                        <td style={{ color: 'var(--text-secondary)' }}>{a.type}</td>
                                        <td><span style={{ display: 'flex', alignItems: 'center', gap: 3, color: 'var(--text-muted)', fontSize: '0.75rem' }}><MapPin size={10} /> {a.location}</span></td>
                                        <td className="mono">{a.population_impact}/10</td>
                                        <td className="mono" style={{ color: 'var(--text-secondary)' }}>${a.repair_cost.toLocaleString()}</td>
                                        <td><span className="mono" style={{ fontWeight: 600, color: healthColor(health) }}>{health.toFixed(0)}</span></td>
                                        <td className="mono" style={{ fontWeight: 600 }}>{risk.toFixed(0)}</td>
                                        <td><RiskBadge score={risk} /></td>
                                        <td>
                                            <div style={{ display: 'flex', gap: 4 }}>
                                                <button className="btn btn-primary btn-sm" onClick={() => nav(`/assets/${a.id}`)}><Eye size={11} /> Details</button>
                                                <button className="btn btn-danger btn-sm" onClick={() => handleSim(a.id, a.name)}><Zap size={11} /></button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
            <ChatWidget />
        </div>
    );
}
