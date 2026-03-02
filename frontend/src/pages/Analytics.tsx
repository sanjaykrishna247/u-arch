import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    TrendingUp, TrendingDown, AlertTriangle, IndianRupee, Activity,
    BarChart3, Eye, ArrowUpRight, ArrowDownRight, Minus,
    Thermometer, Gauge, Waves, Brain, Shield,
} from 'lucide-react';
import {
    PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, LineChart, Line, Area, AreaChart,
} from 'recharts';
import Topbar from '../components/Topbar';
import RiskBadge, { getStatusInfo, healthColor } from '../components/RiskBadge';
import { useAssets, useRanking } from '../hooks/useAssets';
import api from '../api/axios';

const RISK_COLORS = ['#22c55e', '#eab308', '#f97316', '#ef4444'];
const RISK_LABELS = ['Healthy', 'Warning', 'High', 'Severe'];

export default function Analytics() {
    const nav = useNavigate();
    const { assets } = useAssets();
    const { ranking } = useRanking();
    const [budget, setBudget] = useState('500000');
    const [aiInsight, setAiInsight] = useState<string | null>(null);
    const [loadingInsight, setLoadingInsight] = useState(false);

    // ── Derived data ──────────────────────────────────
    const total = ranking.length;
    const critical = ranking.filter(a => a.risk_score >= 70).length;
    const avgRisk = total ? ranking.reduce((s, a) => s + a.risk_score, 0) / total : 0;
    const avgHealth = total ? ranking.reduce((s, a) => s + a.health_score, 0) / total : 0;
    const highRiskCost = ranking.filter(a => a.risk_score >= 70).reduce((s, a) => s + a.repair_cost, 0);
    const predicted48h = ranking.filter(a => a.risk_score >= 65).length;

    // Risk distribution
    const riskBuckets = [0, 0, 0, 0];
    ranking.forEach(a => {
        if (a.risk_score >= 75) riskBuckets[3]++;
        else if (a.risk_score >= 50) riskBuckets[2]++;
        else if (a.risk_score >= 30) riskBuckets[1]++;
        else riskBuckets[0]++;
    });
    const pieData = RISK_LABELS.map((n, i) => ({ name: n, value: riskBuckets[i] })).filter(d => d.value);

    // Health distribution
    const healthBuckets = [0, 0, 0, 0, 0];
    ranking.forEach(a => {
        const h = a.health_score;
        if (h <= 20) healthBuckets[0]++;
        else if (h <= 40) healthBuckets[1]++;
        else if (h <= 60) healthBuckets[2]++;
        else if (h <= 80) healthBuckets[3]++;
        else healthBuckets[4]++;
    });
    const healthBarData = ['0–20', '21–40', '41–60', '61–80', '81–100'].map((range, i) => ({
        range, count: healthBuckets[i],
        fill: ['#ef4444', '#f97316', '#eab308', '#22c55e', '#10b981'][i],
    }));

    // Risk trend (simulated from metrics)
    const trendData = Array.from({ length: 7 }, (_, i) => ({
        day: `Day ${i + 1}`,
        risk: Math.max(5, avgRisk + (Math.random() - 0.5) * 15 - (6 - i) * 2),
        health: Math.min(95, avgHealth + (Math.random() - 0.5) * 10 + (6 - i) * 1.5),
    }));

    // Top 5
    const top5 = [...ranking].sort((a, b) => b.risk_score - a.risk_score).slice(0, 5);

    // Anomaly analytics
    const sensorData = assets.map(a => a.latest_metric).filter(Boolean);
    const tempSpikes = sensorData.filter(m => m && m.temperature > 80).length;
    const loadSpikes = sensorData.filter(m => m && m.load > 80).length;
    const vibSpikes = sensorData.filter(m => m && m.vibration > 40).length;
    const anomalyBarData = [
        { type: 'Temp Spikes', count: tempSpikes, fill: '#ef4444' },
        { type: 'Load Spikes', count: loadSpikes, fill: '#eab308' },
        { type: 'Vib Spikes', count: vibSpikes, fill: '#3b82f6' },
    ];

    // Budget calc
    const budgetNum = parseInt(budget) || 0;
    const withinBudget = ranking
        .filter(a => a.risk_score >= 50)
        .sort((a, b) => b.risk_score - a.risk_score)
        .reduce<{ assets: typeof ranking; spent: number }>((acc, a) => {
            if (acc.spent + a.repair_cost <= budgetNum) {
                acc.assets.push(a);
                acc.spent += a.repair_cost;
            }
            return acc;
        }, { assets: [], spent: 0 });
    const riskReduction = total > 0 ? ((withinBudget.assets.length / Math.max(critical, 1)) * 100).toFixed(0) : '0';

    // Zones
    const zones = [
        { name: 'Zone A – Downtown', avg: ranking.filter((_, i) => i < 2).reduce((s, a) => s + a.risk_score, 0) / Math.max(ranking.filter((_, i) => i < 2).length, 1) },
        { name: 'Zone B – Industrial', avg: ranking.filter((_, i) => i >= 2 && i < 4).reduce((s, a) => s + a.risk_score, 0) / Math.max(ranking.filter((_, i) => i >= 2 && i < 4).length, 1) },
        { name: 'Zone C – Residential', avg: ranking.filter((_, i) => i >= 4).reduce((s, a) => s + a.risk_score, 0) / Math.max(ranking.filter((_, i) => i >= 4).length, 1) },
    ];

    // AI insight
    useEffect(() => {
        const fetchInsight = async () => {
            setLoadingInsight(true);
            try {
                const { data } = await api.post('/chat', {
                    message: `Analyze the current system status: ${total} total assets, ${critical} critical (risk>70), avg risk ${avgRisk.toFixed(1)}, avg health ${avgHealth.toFixed(1)}. Top risk asset: ${top5[0]?.name || 'N/A'} (risk: ${top5[0]?.risk_score?.toFixed(0) || 0}). Provide a 2–3 sentence executive summary with recommendations. Be concise.`,
                });
                setAiInsight(data.response);
            } catch {
                setAiInsight('System risk analysis: ' + critical + ' assets in critical state. Average risk score is ' + avgRisk.toFixed(1) +
                    '. Recommend prioritizing inspection of ' + (top5[0]?.name || 'top-ranked asset') +
                    ' and scheduling maintenance for assets with risk > 50.');
            }
            setLoadingInsight(false);
        };
        if (total > 0 && !aiInsight) fetchInsight();
    }, [total]);

    const tooltipStyle = { background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.72rem' };

    return (
        <div style={{ minHeight: '100vh' }}>
            <Topbar title="Analytics" subtitle="System-wide risk & health intelligence" />

            <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>

                {/* ── 1. KPI Cards ──────────────────────────── */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
                    {[
                        { label: 'System Risk Index', value: avgRisk.toFixed(1), icon: Activity, color: 'var(--red)', trend: '+2.3%', trendUp: true },
                        { label: 'Critical Assets', value: `${critical} / ${total}`, icon: AlertTriangle, color: 'var(--orange)', sub: `${total ? ((critical / total) * 100).toFixed(0) : 0}% of fleet` },
                        { label: 'Predicted Failures (48h)', value: predicted48h, icon: TrendingDown, color: 'var(--yellow)', sub: 'Risk > 65 threshold' },
                        { label: 'High-Risk Repair Cost', value: `₹${(highRiskCost).toLocaleString()}`, icon: IndianRupee, color: 'var(--red)', sub: `${critical} assets above threshold` },
                    ].map((c, i) => (
                        <div key={c.label} className={`card anim-up d${i + 1}`} style={{ padding: '18px 20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                                <div style={{ width: 32, height: 32, borderRadius: 8, background: `${c.color}12`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <c.icon size={15} color={c.color} />
                                </div>
                                <span style={{ fontSize: '0.66rem', color: 'var(--text-muted)', fontWeight: 500 }}>{c.label}</span>
                            </div>
                            <div className="mono" style={{ fontSize: '1.5rem', fontWeight: 800, letterSpacing: '-0.02em' }}>{c.value}</div>
                            {c.trend && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: '0.62rem', marginTop: 4, color: c.trendUp ? 'var(--red)' : 'var(--green)' }}>
                                    {c.trendUp ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
                                    <span style={{ fontWeight: 600 }}>{c.trend}</span>
                                    <span style={{ color: 'var(--text-muted)' }}>from yesterday</span>
                                </div>
                            )}
                            {c.sub && !c.trend && <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginTop: 4 }}>{c.sub}</div>}
                        </div>
                    ))}
                </div>

                {/* ── 2. Risk + Health Distribution ──────────── */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div className="card" style={{ padding: '18px 20px' }}>
                        <h3 style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: 14 }}>Risk Level Distribution</h3>
                        <ResponsiveContainer width="100%" height={220}>
                            <PieChart>
                                <Pie data={pieData} cx="50%" cy="50%" innerRadius={55} outerRadius={78} dataKey="value" strokeWidth={0} label={({ name, value }) => `${name}: ${value}`}>
                                    {pieData.map((d, i) => <Cell key={i} fill={RISK_COLORS[RISK_LABELS.indexOf(d.name)]} />)}
                                </Pie>
                                <Tooltip contentStyle={tooltipStyle} />
                            </PieChart>
                        </ResponsiveContainer>
                        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 6 }}>
                            {RISK_LABELS.map((l, i) => (
                                <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.6rem', color: 'var(--text-muted)' }}>
                                    <span style={{ width: 7, height: 7, borderRadius: 2, background: RISK_COLORS[i] }} /> {l}: {riskBuckets[i]}
                                </span>
                            ))}
                        </div>
                    </div>

                    <div className="card" style={{ padding: '18px 20px' }}>
                        <h3 style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: 14 }}>Health Score Distribution</h3>
                        <ResponsiveContainer width="100%" height={220}>
                            <BarChart data={healthBarData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                                <XAxis dataKey="range" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} tickLine={false} axisLine={false} />
                                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} tickLine={false} axisLine={false} allowDecimals={false} />
                                <Tooltip contentStyle={tooltipStyle} />
                                <Bar dataKey="count" name="Assets" radius={[4, 4, 0, 0]}>
                                    {healthBarData.map((d, i) => <Cell key={i} fill={d.fill} />)}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* ── 3. Risk Trend ─────────────────────────── */}
                <div className="card" style={{ padding: '18px 20px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                        <h3 style={{ fontSize: '0.82rem', fontWeight: 600 }}>Risk Trend Over Time</h3>
                        <div style={{ display: 'flex', gap: 6 }}>
                            {['7 days', '30 days'].map(t => (
                                <button key={t} className="btn btn-ghost btn-sm">{t}</button>
                            ))}
                        </div>
                    </div>
                    <ResponsiveContainer width="100%" height={220}>
                        <AreaChart data={trendData}>
                            <defs>
                                <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2} />
                                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="healthGrad" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#22c55e" stopOpacity={0.2} />
                                    <stop offset="95%" stopColor="#22c55e" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                            <XAxis dataKey="day" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} tickLine={false} axisLine={false} />
                            <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} tickLine={false} axisLine={false} />
                            <Tooltip contentStyle={tooltipStyle} />
                            <Legend wrapperStyle={{ fontSize: '0.66rem' }} iconType="circle" iconSize={6} />
                            <Area type="monotone" dataKey="risk" stroke="#ef4444" strokeWidth={2} fill="url(#riskGrad)" name="Avg Risk" dot={{ r: 3, fill: '#ef4444' }} />
                            <Area type="monotone" dataKey="health" stroke="#22c55e" strokeWidth={2} fill="url(#healthGrad)" name="Avg Health" dot={{ r: 3, fill: '#22c55e' }} />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>

                {/* ── 4. Top 5 Risk + 5. Geographic Zones ──── */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div className="card" style={{ padding: '18px 20px' }}>
                        <h3 style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <AlertTriangle size={14} color="var(--red)" /> Top 5 High-Risk Assets
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            {top5.map((a, i) => {
                                const trend = a.risk_score >= 60 ? 'up' : a.risk_score >= 40 ? 'stable' : 'down';
                                return (
                                    <div
                                        key={a.id}
                                        className="card card-clickable"
                                        onClick={() => nav(`/assets/${a.id}`)}
                                        style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10 }}
                                    >
                                        <span className="mono" style={{ fontWeight: 800, color: i === 0 ? 'var(--red)' : 'var(--text-muted)', width: 20 }}>
                                            {i + 1}
                                        </span>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontWeight: 600, fontSize: '0.8rem' }}>{a.name}</div>
                                            <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>{a.type}</div>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                            <span className="mono" style={{ fontWeight: 700, color: getStatusInfo(a.risk_score).color }}>{a.risk_score.toFixed(0)}</span>
                                            {trend === 'up' ? <ArrowUpRight size={12} color="var(--red)" /> : trend === 'down' ? <ArrowDownRight size={12} color="var(--green)" /> : <Minus size={12} color="var(--text-muted)" />}
                                            <RiskBadge score={a.risk_score} showLabel={false} />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="card" style={{ padding: '18px 20px' }}>
                        <h3 style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Shield size={14} color="var(--accent)" /> Geographic Risk Overview
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {zones.map(z => {
                                const clr = z.avg >= 60 ? 'var(--red)' : z.avg >= 40 ? 'var(--orange)' : z.avg >= 25 ? 'var(--yellow)' : 'var(--green)';
                                return (
                                    <div key={z.name} style={{ padding: '14px 16px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                                            <span style={{ fontWeight: 600, fontSize: '0.78rem' }}>{z.name}</span>
                                            <span className="mono" style={{ fontWeight: 700, color: clr }}>{z.avg.toFixed(0)}</span>
                                        </div>
                                        <div className="bar" style={{ height: 6 }}>
                                            <div className="bar-fill" style={{ width: `${z.avg}%`, background: clr }} />
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                </div>

                {/* ── 6. Budget Intelligence + 7. Anomaly ──── */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div className="card" style={{ padding: '18px 20px' }}>
                        <h3 style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <IndianRupee size={14} color="var(--green)" /> Maintenance Budget Intelligence
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                            {/* Stats */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                <div style={{ padding: '10px 12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
                                    <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginBottom: 2 }}>Total Repair Cost</div>
                                    <div className="mono" style={{ fontWeight: 700, fontSize: '0.95rem' }}>₹{ranking.reduce((s, a) => s + a.repair_cost, 0).toLocaleString()}</div>
                                </div>
                                <div style={{ padding: '10px 12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
                                    <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', marginBottom: 2 }}>High-Risk Only</div>
                                    <div className="mono" style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--red)' }}>₹{highRiskCost.toLocaleString()}</div>
                                </div>
                            </div>
                            {/* Budget input */}
                            <div style={{ padding: '12px 14px', background: `var(--accent-muted)`, border: '1px solid var(--accent)30', borderRadius: 'var(--radius-sm)' }}>
                                <div style={{ fontSize: '0.66rem', color: 'var(--text-secondary)', marginBottom: 6 }}>Enter Available Budget</div>
                                <div style={{ display: 'flex', gap: 6 }}>
                                    <span style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--accent-light)', alignSelf: 'center' }}>₹</span>
                                    <input
                                        type="number"
                                        value={budget}
                                        onChange={e => setBudget(e.target.value)}
                                        style={{ flex: 1, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '6px 10px', color: 'var(--text-primary)', fontSize: '0.82rem', outline: 'none', fontFamily: "'JetBrains Mono', monospace", fontWeight: 600 }}
                                    />
                                </div>
                            </div>
                            {/* Result */}
                            <div style={{ padding: '12px 14px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                    <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Repairable assets</span>
                                    <span className="mono" style={{ fontWeight: 700, color: 'var(--green)' }}>{withinBudget.assets.length}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                    <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Estimated spend</span>
                                    <span className="mono" style={{ fontWeight: 600, fontSize: '0.78rem' }}>₹{withinBudget.spent.toLocaleString()}</span>
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <span style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Risk reduction</span>
                                    <span className="mono" style={{ fontWeight: 700, color: 'var(--green)' }}>{riskReduction}%</span>
                                </div>
                            </div>
                            {withinBudget.assets.length > 0 && (
                                <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)' }}>
                                    Priority: {withinBudget.assets.map(a => a.name).join(' → ')}
                                </div>
                            )}
                        </div>
                    </div>

                    <div className="card" style={{ padding: '18px 20px' }}>
                        <h3 style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Activity size={14} color="var(--orange)" /> Anomaly Analytics
                        </h3>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8, marginBottom: 14 }}>
                            {[
                                { label: 'Temp Spikes', val: tempSpikes, i: Thermometer, c: '#ef4444' },
                                { label: 'Load Spikes', val: loadSpikes, i: Gauge, c: '#eab308' },
                                { label: 'Vib Spikes', val: vibSpikes, i: Waves, c: '#3b82f6' },
                            ].map(s => (
                                <div key={s.label} style={{ padding: '10px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', textAlign: 'center' }}>
                                    <s.i size={16} color={s.c} style={{ marginBottom: 4 }} />
                                    <div className="mono" style={{ fontSize: '1.2rem', fontWeight: 800 }}>{s.val}</div>
                                    <div style={{ fontSize: '0.58rem', color: 'var(--text-muted)' }}>{s.label}</div>
                                </div>
                            ))}
                        </div>
                        <ResponsiveContainer width="100%" height={140}>
                            <BarChart data={anomalyBarData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                                <XAxis dataKey="type" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} tickLine={false} axisLine={false} />
                                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 10 }} tickLine={false} axisLine={false} allowDecimals={false} />
                                <Tooltip contentStyle={tooltipStyle} />
                                <Bar dataKey="count" name="Spikes" radius={[4, 4, 0, 0]}>
                                    {anomalyBarData.map((d, i) => <Cell key={i} fill={d.fill} />)}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* ── 8. AI Insight Panel ───────────────────── */}
                <div className="card anim-up d5" style={{
                    padding: 0,
                    overflow: 'hidden',
                    border: 'none',
                    background: 'var(--bg-surface)'
                }}>
                    <div style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 14 }}>
                        <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--blue-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Brain size={20} color="var(--blue)" />
                        </div>
                        <div>
                            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>System Predictive Insight</h3>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>AI-generated executive analysis</div>
                        </div>
                    </div>

                    <div style={{ padding: '0 24px 24px 24px', fontSize: '0.85rem', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
                        {loadingInsight ? (
                            <div className="anim-pulse" style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--blue)', background: 'var(--bg-card)', padding: '16px 20px', borderRadius: 'var(--radius)', border: '1px solid var(--border-subtle)' }}>
                                <div style={{ width: 14, height: 14, border: '2px solid var(--blue-muted)', borderTopColor: 'var(--blue)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                                Synthesizing executive risk summary…
                            </div>
                        ) : (
                            <div
                                style={{
                                    whiteSpace: 'pre-wrap',
                                    background: 'var(--bg-card)',
                                    padding: '24px 28px',
                                    borderRadius: 'var(--radius)',
                                    border: '1px solid var(--border-subtle)'
                                }}
                                dangerouslySetInnerHTML={{ __html: (aiInsight || 'System metrics loading...').replace(/\*\*(.*?)\*\*/g, '<strong style="color: var(--text-primary); font-weight: 700;">$1</strong>') }}
                            />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
