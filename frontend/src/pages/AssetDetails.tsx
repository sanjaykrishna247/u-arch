import { useParams, useNavigate } from 'react-router-dom';
import { useEffect, useState, useCallback } from 'react';
import { ArrowLeft, Thermometer, Gauge, Waves, Heart, ShieldAlert, Users, IndianRupee, Zap, MapPin, RefreshCw, TrendingDown, Wrench, AlertTriangle, CheckCircle, Clock } from 'lucide-react';
import api from '../api/axios';
import Topbar from '../components/Topbar';
import ChartCard from '../components/ChartCard';
import RiskBadge, { getStatusInfo, healthColor } from '../components/RiskBadge';
import ChatWidget from '../components/ChatWidget';
import Toast from '../components/Toast';
import { simulateAnomaly } from '../hooks/useAssets';
import type { Asset, Metric } from '../types/asset';

export default function AssetDetails() {
    const { id } = useParams<{ id: string }>();
    const nav = useNavigate();
    const [asset, setAsset] = useState<Asset | null>(null);
    const [metrics, setMetrics] = useState<Metric[]>([]);
    const [loading, setLoading] = useState(true);
    const [simulating, setSim] = useState(false);
    const [refreshing, setRef] = useState(false);
    const [toast, setToast] = useState<string | null>(null);

    const load = useCallback(async () => {
        if (!id) return;
        setLoading(true);
        const [a, m] = await Promise.all([api.get<Asset>(`/assets/${id}`), api.get<Metric[]>(`/assets/${id}/metrics`)]);
        setAsset(a.data); setMetrics(m.data); setLoading(false);
    }, [id]);

    useEffect(() => { load(); }, [load]);

    const doSim = async () => { if (!id) return; setSim(true); await simulateAnomaly(id); await load(); setToast(`Anomaly injected → ${asset?.name}`); setSim(false); };
    const doRefresh = async () => { setRef(true); await load(); setRef(false); };

    if (loading) return <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)' }}>Loading…</div>;
    if (!asset) return <div style={{ padding: 60, textAlign: 'center', color: 'var(--text-muted)' }}>Asset not found</div>;

    const m = asset.latest_metric;
    const h = m?.health_score ?? 100;
    const r = m?.risk_score ?? 0;
    const rs = getStatusInfo(r);
    const hSev = (100 - h).toFixed(1);
    const popF = (asset.population_impact * 5).toFixed(1);
    const costF = ((asset.repair_cost / 100_000) * 10).toFixed(1);

    return (
        <div style={{ minHeight: '100vh' }}>
            <Topbar title={asset.name} subtitle={`${asset.type} · ${asset.location}`} />
            {toast && <Toast message={toast} type="danger" onClose={() => setToast(null)} />}

            <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>
                {/* Back + actions */}
                <div className="anim-fade" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <button className="btn btn-ghost" onClick={() => nav('/')}><ArrowLeft size={14} /> Back</button>
                    <div style={{ display: 'flex', gap: 8 }}>
                        <RiskBadge score={r} size="md" />
                        <button className="btn btn-ghost" onClick={doRefresh} disabled={refreshing}><RefreshCw size={13} className={refreshing ? 'anim-spin' : ''} /> Refresh</button>
                        <button className="btn btn-danger" onClick={doSim} disabled={simulating}><Zap size={14} /> {simulating ? '…' : 'Simulate Anomaly'}</button>
                    </div>
                </div>

                {/* Info bar */}
                <div className="card anim-up" style={{ padding: '16px 20px', display: 'flex', alignItems: 'center', gap: 14 }}>
                    <div style={{ width: 42, height: 42, borderRadius: 10, background: 'var(--accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>
                        {asset.type === 'Bridge' ? '🌉' : asset.type === 'Water Pump' ? '💧' : asset.type === 'Dam' ? '🏗️' : '⚡'}
                    </div>
                    <div>
                        <div style={{ fontWeight: 700, fontSize: '1rem' }}>{asset.name}</div>
                        <div style={{ display: 'flex', gap: 16, marginTop: 3, flexWrap: 'wrap' }}>
                            {[{ i: MapPin, t: asset.location }, { i: Users, t: `Impact ${asset.population_impact}/10` }, { i: IndianRupee, t: `₹${asset.repair_cost.toLocaleString('en-IN')}` }].map(x => (
                                <span key={x.t} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.72rem', color: 'var(--text-muted)' }}><x.i size={12} /> {x.t}</span>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Score cards */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div className="card anim-up d1" style={{ padding: '24px 28px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 12 }}>
                            <Heart size={15} color={healthColor(h)} />
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Health Score</span>
                        </div>
                        <div className="mono" style={{ fontSize: '3rem', fontWeight: 800, color: healthColor(h), lineHeight: 1 }}>{h.toFixed(0)}</div>
                        <div className="bar" style={{ margin: '12px auto', width: '60%', height: 5 }}>
                            <div className="bar-fill" style={{ width: `${h}%`, background: healthColor(h) }} />
                        </div>
                        <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                            {h >= 70 ? 'Good condition' : h >= 50 ? 'Needs monitoring' : h >= 30 ? 'Requires attention' : 'Critical — act now'}
                        </div>
                    </div>
                    <div className="card anim-up d2" style={{ padding: '24px 28px', textAlign: 'center' }}>
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 12 }}>
                            <ShieldAlert size={15} color={rs.color} />
                            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: 500 }}>Risk Score</span>
                        </div>
                        <div className="mono" style={{ fontSize: '3rem', fontWeight: 800, color: rs.color, lineHeight: 1 }}>{r.toFixed(0)}</div>
                        <div className="bar" style={{ margin: '12px auto', width: '60%', height: 5 }}>
                            <div className="bar-fill" style={{ width: `${r}%`, background: rs.color }} />
                        </div>
                        <RiskBadge score={r} size="md" />
                    </div>
                </div>

                {/* Sensors */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                    {[
                        { icon: Thermometer, l: 'Temperature', v: m?.temperature, u: '°C', c: '#ef4444', max: 120 },
                        { icon: Gauge, l: 'Load', v: m?.load, u: '%', c: '#eab308', max: 100 },
                        { icon: Waves, l: 'Vibration', v: m?.vibration, u: ' Hz', c: '#3b82f6', max: 80 },
                    ].map((s, i) => (
                        <div key={s.l} className={`card anim-up d${i + 1}`} style={{ padding: '16px 18px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                                <div style={{ width: 30, height: 30, borderRadius: 8, background: `${s.c}12`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><s.icon size={14} color={s.c} /></div>
                                <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{s.l}</span>
                            </div>
                            <div className="mono" style={{ fontSize: '1.4rem', fontWeight: 700 }}>{s.v?.toFixed(1) ?? '—'}{s.u}</div>
                            <div className="bar" style={{ marginTop: 8 }}><div className="bar-fill" style={{ width: `${Math.min(((s.v ?? 0) / s.max) * 100, 100)}%`, background: s.c }} /></div>
                        </div>
                    ))}
                </div>

                {/* Charts */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <ChartCard title="Health & Risk History" metrics={metrics} />
                    <ChartCard title="Sensor Readings" metrics={metrics} lines={[
                        { key: 'temperature', color: '#ef4444', label: 'Temp' },
                        { key: 'load', color: '#eab308', label: 'Load' },
                        { key: 'vibration', color: '#3b82f6', label: 'Vibration' },
                    ]} />
                </div>

                {/* Predictive Intelligence */}
                {(() => {
                    const healthScores = metrics.map(m => m.health_score);
                    if (healthScores.length < 2) return null;
                    // Simple linear regression: predict when health hits 20
                    const n = healthScores.length;
                    const xs = healthScores.map((_, i) => i);
                    const meanX = xs.reduce((a, b) => a + b, 0) / n;
                    const meanY = healthScores.reduce((a, b) => a + b, 0) / n;
                    const num = xs.reduce((s, x, i) => s + (x - meanX) * (healthScores[i] - meanY), 0);
                    const den = xs.reduce((s, x) => s + (x - meanX) ** 2, 0);
                    const slope = den !== 0 ? num / den : 0;
                    const intercept = meanY - slope * meanX;
                    const currentHealth = healthScores[healthScores.length - 1];
                    const degrading = slope < -0.5;
                    const critThreshold = 20;
                    let failureDate = '';
                    let daysLeft = 0;
                    if (degrading && currentHealth > critThreshold) {
                        const stepsToFail = (critThreshold - intercept) / slope - (n - 1);
                        daysLeft = Math.max(1, Math.round(Math.abs(stepsToFail) * 7));
                        const fd = new Date();
                        fd.setDate(fd.getDate() + daysLeft);
                        failureDate = fd.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
                    }
                    const ratePerDay = Math.abs(slope / 7).toFixed(2);

                    return (
                        <div className="card anim-up" style={{ padding: '20px 24px' }}>
                            <h3 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 7 }}>
                                <ShieldAlert size={15} color="#7c3aed" /> Predictive Intelligence
                            </h3>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14 }}>
                                <div style={{ padding: '14px 16px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
                                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 6 }}>Health Trend</div>
                                    <div style={{ fontSize: '1.1rem', fontWeight: 700, color: degrading ? '#ef4444' : '#22c55e' }}>
                                        {degrading ? '↓ Declining' : slope > 0.5 ? '↑ Improving' : '→ Stable'}
                                    </div>
                                    <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 4 }}>
                                        {degrading ? `-${ratePerDay}/day` : 'Within normal range'}
                                    </div>
                                </div>
                                <div style={{ padding: '14px 16px', background: degrading ? '#ef444408' : '#22c55e08', borderRadius: 'var(--radius-sm)', border: `1px solid ${degrading ? '#ef444420' : '#22c55e20'}`, textAlign: 'center' }}>
                                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 6 }}>Predicted Failure</div>
                                    <div style={{ fontSize: degrading ? '0.92rem' : '1rem', fontWeight: 700, color: degrading ? '#ef4444' : '#22c55e' }}>
                                        {degrading ? failureDate : 'No failure predicted'}
                                    </div>
                                    <div className="mono" style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 4 }}>
                                        {degrading ? `~${daysLeft} days remaining` : 'Next 90 days safe ✓'}
                                    </div>
                                </div>
                                <div style={{ padding: '14px 16px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
                                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginBottom: 6 }}>Recommended Action</div>
                                    <div style={{ fontSize: '0.88rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                                        {degrading && daysLeft < 30 ? '🚨 Urgent Repair' : degrading ? '🔧 Schedule Maintenance' : '✅ Continue Monitoring'}
                                    </div>
                                    <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 4 }}>
                                        {degrading && daysLeft < 30 ? 'Immediate action required' : degrading ? `Before ${failureDate}` : 'Routine inspection per schedule'}
                                    </div>
                                </div>
                            </div>
                        </div>
                    );
                })()}

                {/* Breakdown + Mitigation */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div className="card" style={{ padding: '18px 20px' }}>
                        <h3 style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <TrendingDown size={14} color="var(--accent)" /> Risk Breakdown
                        </h3>
                        {[
                            { l: 'Health Severity', f: '(100 - health) × 0.5', v: hSev, w: '50%', c: 'var(--red)' },
                            { l: 'Population Factor', f: 'impact × 5 × 0.3', v: popF, w: '30%', c: 'var(--yellow)' },
                            { l: 'Cost Factor', f: 'cost/100k × 10 × 0.2', v: costF, w: '20%', c: 'var(--blue)' },
                        ].map(x => (
                            <div key={x.l} style={{ padding: '10px 12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', marginBottom: 6, border: '1px solid var(--border-subtle)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', marginBottom: 2 }}>
                                    <span style={{ fontWeight: 600 }}>{x.l}</span>
                                    <span style={{ color: 'var(--text-muted)', fontSize: '0.62rem' }}>{x.w}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span className="mono" style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>{x.f}</span>
                                    <span className="mono" style={{ fontWeight: 700, color: x.c }}>{x.v}</span>
                                </div>
                            </div>
                        ))}
                        <div style={{ padding: '12px', background: `${rs.color}10`, border: `1px solid ${rs.color}25`, borderRadius: 'var(--radius-sm)', marginTop: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontWeight: 600, fontSize: '0.8rem' }}>Final Risk</span>
                            <span className="mono" style={{ fontSize: '1.3rem', fontWeight: 800, color: rs.color }}>{r.toFixed(1)}</span>
                        </div>
                    </div>

                    <div className="card" style={{ padding: '18px 20px' }}>
                        <h3 style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Wrench size={14} color="var(--green)" /> Mitigation
                        </h3>
                        {getMitigations(r, m).map((mi, i) => (
                            <div key={i} className={`anim-up d${Math.min(i + 1, 4)}`} style={{ padding: '10px 12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', marginBottom: 6, border: '1px solid var(--border-subtle)', display: 'flex', gap: 10 }}>
                                <div style={{ width: 24, height: 24, borderRadius: 6, background: mi.urgent ? 'var(--red-muted)' : 'var(--green-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1 }}>
                                    {mi.urgent ? <AlertTriangle size={11} color="var(--red)" /> : <CheckCircle size={11} color="var(--green)" />}
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.75rem', fontWeight: 600 }}>{mi.title}</div>
                                    <div style={{ fontSize: '0.65rem', color: 'var(--text-muted)', marginTop: 2 }}>{mi.desc}</div>
                                    {mi.time && <div style={{ fontSize: '0.6rem', color: mi.urgent ? 'var(--red)' : 'var(--accent-light)', fontWeight: 600, marginTop: 4, display: 'flex', alignItems: 'center', gap: 3 }}><Clock size={9} /> {mi.time}</div>}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
            <ChatWidget assetId={id} />
        </div>
    );
}

function getMitigations(risk: number, m: Metric | null) {
    const out: { title: string; desc: string; time?: string; urgent: boolean }[] = [];
    if (risk >= 75) out.push({ title: 'Emergency Inspection', desc: 'Deploy field team for immediate assessment.', time: 'Within 4h', urgent: true });
    if (m && m.temperature > 80) out.push({ title: 'Cool-Down Protocol', desc: `Temp ${m.temperature.toFixed(0)}°C exceeds safe limit. Reduce load.`, time: 'Within 2h', urgent: true });
    if (m && m.vibration > 35) out.push({ title: 'Vibration Check', desc: `${m.vibration.toFixed(0)} Hz is abnormal. Inspect mounting.`, time: 'Within 24h', urgent: risk >= 50 });
    if (m && m.load > 70) out.push({ title: 'Reduce Load', desc: `Load at ${m.load.toFixed(0)}%. Redistribute or activate backup.`, time: 'Within 12h', urgent: false });
    if (risk >= 50 && risk < 75) out.push({ title: 'Schedule Maintenance', desc: 'Elevated risk. Book preventive maintenance window.', time: 'Within 48h', urgent: false });
    if (out.length === 0) { out.push({ title: 'Continue Monitoring', desc: 'All metrics normal.', urgent: false }); out.push({ title: 'Routine Check', desc: 'Standard maintenance per schedule.', time: 'Per schedule', urgent: false }); }
    return out;
}
