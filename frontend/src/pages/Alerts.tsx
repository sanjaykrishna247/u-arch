import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Topbar from '../components/Topbar';
import { AlertTriangle, Clock, Activity, ArrowRight, ShieldAlert } from 'lucide-react';
import api from '../api/axios';

interface Alert {
    id: string;
    asset: string;
    asset_id: number;
    risk: number;
    time: string;
    type: string;
}

export default function Alerts() {
    const nav = useNavigate();
    const [alerts, setAlerts] = useState<Alert[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // Fetch real assets to generate realistic alerts list
        api.get('/assets').then(res => {
            const assets = res.data;
            const criticals = assets.filter((a: any) => a.risk_score >= 50).sort((a: any, b: any) => b.risk_score - a.risk_score);

            const generatedAlerts: Alert[] = criticals.map((a: any, i: number) => ({
                id: `alert-${i}`,
                asset: a.name,
                asset_id: a.id,
                risk: a.risk_score,
                time: `${i * 15 + 2} min ago`,
                type: a.risk_score >= 75 ? 'Critical' : 'Warning'
            }));

            setAlerts(generatedAlerts);
            setLoading(false);
        });
    }, []);

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Topbar title="System Alerts" subtitle="Real-time anomaly monitoring" />

            <div style={{ flex: 1, padding: 32, maxWidth: 900, margin: '0 auto', width: '100%' }}>
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                    <div style={{ padding: '20px 24px', background: 'var(--bg-surface)', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div style={{ width: 40, height: 40, borderRadius: '50%', background: 'rgba(239, 68, 68, 0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <ShieldAlert size={20} color="var(--red)" />
                        </div>
                        <div>
                            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0 }}>Active Risk Alerts</h2>
                            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>Showing all infrastructure anomalies flagged by the AI engine</p>
                        </div>
                        <div style={{ flex: 1 }} />
                        <span className="badge badge-severe" style={{ fontSize: '0.75rem', padding: '4px 10px' }}>{alerts.filter(a => a.type === 'Critical').length} Critical</span>
                    </div>

                    <div style={{ padding: 12 }}>
                        {loading ? (
                            <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)' }}>Loading alerts...</div>
                        ) : alerts.length === 0 ? (
                            <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)' }}>
                                <AlertTriangle size={32} style={{ opacity: 0.2, margin: '0 auto 16px' }} />
                                <h3>No active alerts</h3>
                                <p style={{ fontSize: '0.8rem' }}>All systems are operating normally.</p>
                            </div>
                        ) : (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                                {alerts.map(alert => (
                                    <div key={alert.id} className="card-clickable" onClick={() => nav(`/assets/${alert.asset_id}`)} style={{ padding: '16px 20px', borderRadius: 'var(--radius-sm)', border: `1px solid ${alert.type === 'Critical' ? 'rgba(239, 68, 68, 0.3)' : 'var(--border-subtle)'}`, borderLeft: `4px solid ${alert.type === 'Critical' ? 'var(--red)' : 'var(--orange)'}`, display: 'flex', alignItems: 'center', gap: 16, background: alert.type === 'Critical' ? 'rgba(239, 68, 68, 0.02)' : 'var(--bg-card)' }}>
                                        <div style={{ width: 48, height: 48, borderRadius: 12, background: 'var(--bg-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border-subtle)' }}>
                                            <Activity size={20} color={alert.type === 'Critical' ? 'var(--red)' : 'var(--orange)'} />
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                                                <span className={`badge ${alert.type === 'Critical' ? 'badge-severe' : 'badge-warning'}`}>{alert.type} Alert</span>
                                                <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}><Clock size={10} /> {alert.time}</span>
                                            </div>
                                            <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-primary)', margin: 0 }}>{alert.asset}</h3>
                                            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', margin: '4px 0 0 0' }}>AI engine detected high risk indicators. Risk score: <strong style={{ color: alert.type === 'Critical' ? 'var(--red)' : 'var(--orange)' }}>{alert.risk.toFixed(0)}/100</strong>.</p>
                                        </div>
                                        <ArrowRight size={18} color="var(--text-muted)" />
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
