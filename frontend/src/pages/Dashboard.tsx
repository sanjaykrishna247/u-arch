import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    BarChart3, AlertTriangle, Activity, Shield, Eye, Zap, Clock, ChevronRight,
    TrendingUp, TrendingDown, Gauge, Building2, List,
} from 'lucide-react';
import {
    PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis,
    CartesianGrid, Tooltip,
} from 'recharts';
import Topbar from '../components/Topbar';
import AssetCard from '../components/AssetCard';
import RiskBadge, { getStatusInfo, healthColor } from '../components/RiskBadge';
import RiskMap from '../components/RiskMap';
import ChatWidget from '../components/ChatWidget';
import AnalyticsModal from '../components/AnalyticsModal';
import Toast from '../components/Toast';
import { useAssets, useDashboardSummary, useRanking } from '../hooks/useAssets';

const tooltipStyle = {
    contentStyle: {
        background: '#1e1f27',
        border: '1px solid #27282f',
        borderRadius: '6px',
        fontSize: '0.72rem',
        color: '#fafafa',
    },
    itemStyle: { color: '#a1a1aa' },
    labelStyle: { color: '#fafafa', fontWeight: 600 },
};

export default function Dashboard() {
    const nav = useNavigate();
    const { assets, loading, refetch } = useAssets();
    const { summary, refetch: refetchS } = useDashboardSummary();
    const { ranking, refetch: refetchR } = useRanking();

    const [showAnalytics, setShowAnalytics] = useState(false);
    const [filterCritical, setFilterCritical] = useState(false);
    const [toastMsg, setToastMsg] = useState<string | null>(null);
    const [alerts, setAlerts] = useState<{ asset: string; time: string; risk: number }[]>([]);

    const refresh = useCallback(() => { refetch(); refetchS(); refetchR(); }, [refetch, refetchS, refetchR]);

    const onAnomaly = useCallback((name: string) => {
        refresh();
        setToastMsg(`Anomaly injected → ${name} `);
        setAlerts(prev => [{ asset: name, time: new Date().toLocaleTimeString(), risk: 80 + Math.random() * 20 }, ...prev.slice(0, 9)]);
    }, [refresh]);

    const shown = filterCritical ? assets.filter(a => (a.latest_metric?.risk_score ?? 0) >= 70) : assets;

    // ── Chart data ────────────────
    const typeCounts: Record<string, number> = {};
    ranking.forEach(a => { typeCounts[a.type] = (typeCounts[a.type] || 0) + 1; });
    const typeData = Object.entries(typeCounts).map(([name, value]) => ({ name, value }));
    const typeColors = ['#7c3aed', '#3b82f6', '#22c55e', '#f97316'];

    // Health distribution
    const healthBuckets = [
        { name: '0-20', count: 0, fill: '#ef4444' },
        { name: '21-40', count: 0, fill: '#f97316' },
        { name: '41-60', count: 0, fill: '#eab308' },
        { name: '61-80', count: 0, fill: '#22c55e' },
        { name: '81-100', count: 0, fill: '#16a34a' },
    ];
    ranking.forEach(a => {
        const idx = Math.min(Math.floor(a.health_score / 20), 4);
        healthBuckets[idx].count++;
    });

    const avgHealth = ranking.length ? ranking.reduce((s, a) => s + a.health_score, 0) / ranking.length : 0;
    const avgRisk = summary?.avg_risk ?? 0;

    const cards = [
        { label: 'Total Assets', value: summary?.total_assets ?? 0, icon: BarChart3, color: '#7c3aed', onClick: () => nav('/assets'), hint: 'View all' },
        { label: 'Critical', value: summary?.critical_assets ?? 0, icon: AlertTriangle, color: '#ef4444', onClick: () => setFilterCritical(v => !v), hint: filterCritical ? 'Show all' : 'Filter', active: filterCritical },
        { label: 'Avg Risk', value: summary?.avg_risk?.toFixed(1) ?? '—', icon: Activity, color: '#f59e0b', onClick: () => setShowAnalytics(true), hint: 'Analytics' },
        { label: 'Highest Risk', value: summary?.highest_risk_asset?.name ?? '—', icon: Shield, color: '#ef4444', onClick: () => { if (summary?.highest_risk_asset) nav(`/ assets / ${summary.highest_risk_asset.id} `); }, hint: 'Details', small: true },
    ];

    return (
        <div style={{ minHeight: '100vh' }}>
            <Topbar title="Dashboard" subtitle="Infrastructure risk overview" />
            {toastMsg && <Toast message={toastMsg} type="danger" onClose={() => setToastMsg(null)} />}
            {showAnalytics && <AnalyticsModal ranking={ranking} onClose={() => setShowAnalytics(false)} />}

            <div style={{ display: 'flex' }}>
                {/* Main */}
                <div style={{ flex: 1, padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>

                    {/* ── Cards ───────────────── */}
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
                        {cards.map((c, i) => (
                            <div
                                key={c.label}
                                className={`card card - clickable anim - up d${i + 1} `}
                                onClick={c.onClick}
                                style={{ padding: '16px 18px', borderColor: c.active ? 'var(--accent)' : undefined }}
                            >
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                                    <c.icon size={16} color={c.color} />
                                    <ChevronRight size={12} color="var(--text-faint)" />
                                </div>
                                <div className={c.small ? '' : 'mono'} style={{ fontSize: c.small ? '0.82rem' : '1.35rem', fontWeight: 700, lineHeight: 1.2, letterSpacing: '-0.02em' }}>
                                    {c.value}
                                </div>
                                <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', marginTop: 3, display: 'flex', justifyContent: 'space-between' }}>
                                    <span>{c.label}</span>
                                    <span style={{ color: 'var(--accent-light)', fontWeight: 500 }}>{c.hint}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* ── Ranking Table ────────── */}
                    <div className="card anim-up" style={{ padding: 0, overflow: 'hidden' }}>
                        <div style={{ padding: '14px 18px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 8 }}>
                            <h3 style={{ fontSize: '0.82rem', fontWeight: 600, flex: 1 }}>Risk Ranking</h3>
                            <span className="badge badge-neutral">{ranking.length} assets</span>
                        </div>
                        <div style={{ overflowX: 'auto' }}>
                            <table className="data-table">
                                <thead>
                                    <tr>
                                        {['#', 'Asset', 'Type', 'Health', 'Risk', 'Status', ''].map(h => <th key={h}>{h}</th>)}
                                    </tr>
                                </thead>
                                <tbody>
                                    {ranking.map((a, i) => (
                                        <tr key={a.id}>
                                            <td><span className="mono" style={{ color: i === 0 ? 'var(--red)' : 'var(--text-muted)', fontWeight: 600 }}>{i + 1}</span></td>
                                            <td style={{ fontWeight: 600 }}>{a.name}</td>
                                            <td style={{ color: 'var(--text-secondary)' }}>{a.type}</td>
                                            <td>
                                                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                                    <span className="mono" style={{ fontWeight: 600, color: healthColor(a.health_score), width: 24 }}>{a.health_score.toFixed(0)}</span>
                                                    <div className="bar" style={{ width: 50 }}>
                                                        <div className="bar-fill" style={{ width: `${a.health_score}% `, background: healthColor(a.health_score) }} />
                                                    </div>
                                                </div>
                                            </td>
                                            <td><span className="mono" style={{ fontWeight: 600, color: getStatusInfo(a.risk_score).color }}>{a.risk_score.toFixed(0)}</span></td>
                                            <td><RiskBadge score={a.risk_score} /></td>
                                            <td>
                                                <button className="btn btn-ghost btn-sm" onClick={() => nav(`/ assets / ${a.id} `)}>
                                                    <Eye size={12} /> View
                                                </button>
                                            </td>
                                        </tr>
                                    ))}
                                    {ranking.length === 0 && (
                                        <tr><td colSpan={7} style={{ textAlign: 'center', padding: 28, color: 'var(--text-muted)' }}>{loading ? 'Loading…' : 'No assets. Run seed.py first.'}</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* ── System Overview + Map ─────────── */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, alignItems: 'stretch' }}>
                        {/* System Overview */}
                        <div className="card" style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column' }}>
                            <h3 style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                                <Gauge size={14} color="var(--accent)" /> System Overview
                            </h3>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, marginBottom: 14 }}>
                                <div style={{ padding: '10px 12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
                                    <div style={{ fontSize: '0.58rem', color: 'var(--text-muted)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                                        <TrendingUp size={9} color="var(--green)" /> Avg Health
                                    </div>
                                    <span className="mono" style={{ fontSize: '1.1rem', fontWeight: 800, color: healthColor(avgHealth) }}>{avgHealth.toFixed(1)}</span>
                                </div>
                                <div style={{ padding: '10px 12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
                                    <div style={{ fontSize: '0.58rem', color: 'var(--text-muted)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                                        <TrendingDown size={9} color="var(--red)" /> Avg Risk
                                    </div>
                                    <span className="mono" style={{ fontSize: '1.1rem', fontWeight: 800, color: getStatusInfo(avgRisk).color }}>{avgRisk.toFixed(1)}</span>
                                </div>
                            </div>

                            {/* Asset type pie */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, flex: 1 }}>
                                <div>
                                    <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', fontWeight: 500, marginBottom: 6 }}>Asset Types</div>
                                    <ResponsiveContainer width="100%" height={110}>
                                        <PieChart>
                                            <Pie data={typeData} cx="50%" cy="50%" innerRadius={28} outerRadius={45} dataKey="value" strokeWidth={0}>
                                                {typeData.map((_, i) => <Cell key={i} fill={typeColors[i % typeColors.length]} />)}
                                            </Pie>
                                            <Tooltip {...tooltipStyle} />
                                        </PieChart>
                                    </ResponsiveContainer>
                                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 10px', justifyContent: 'center' }}>
                                        {typeData.map((d, i) => (
                                            <span key={d.name} style={{ fontSize: '0.55rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 3 }}>
                                                <span style={{ width: 6, height: 6, borderRadius: 2, background: typeColors[i] }} />{d.name}: {d.value}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <div style={{ fontSize: '0.62rem', color: 'var(--text-muted)', fontWeight: 500, marginBottom: 6 }}>Health Distribution</div>
                                    <ResponsiveContainer width="100%" height={120}>
                                        <BarChart data={healthBuckets} barCategoryGap="15%">
                                            <XAxis dataKey="name" tick={{ fill: '#52525b', fontSize: 8 }} axisLine={false} tickLine={false} />
                                            <YAxis tick={{ fill: '#52525b', fontSize: 8 }} axisLine={false} tickLine={false} width={18} />
                                            <Tooltip {...tooltipStyle} />
                                            <Bar dataKey="count" radius={[3, 3, 0, 0]} animationDuration={800}>
                                                {healthBuckets.map((b, i) => <Cell key={i} fill={b.fill} />)}
                                            </Bar>
                                        </BarChart>
                                    </ResponsiveContainer>
                                </div>
                            </div>
                        </div>

                        {/* Risk Map */}
                        <div className="card" style={{ padding: '18px 20px', display: 'flex', flexDirection: 'column', position: 'relative', overflow: 'hidden' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, zIndex: 2 }}>
                                <h3 style={{ fontSize: '0.82rem', fontWeight: 600 }}>Risk Map</h3>
                                <div style={{ display: 'flex', gap: 8 }}>
                                    {[{ c: 'var(--green)', l: 'OK' }, { c: 'var(--yellow)', l: 'Warn' }, { c: 'var(--orange)', l: 'High' }, { c: 'var(--red)', l: 'Crit' }].map(x => (
                                        <span key={x.l} style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: '0.58rem', color: 'var(--text-muted)' }}>
                                            <span style={{ width: 6, height: 6, borderRadius: '50%', background: x.c }} /> {x.l}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <div style={{ flex: 1, minHeight: 220, position: 'relative', zIndex: 1 }}>
                                <RiskMap assets={ranking} />
                            </div>
                        </div>
                    </div>

                    {/* ── Assets Grid ─────────── */}
                    <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16, paddingBottom: 10, borderBottom: '1px solid var(--border-subtle)' }}>
                            <div style={{ width: 32, height: 32, borderRadius: 8, background: 'var(--accent-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <List size={16} color="var(--accent)" />
                            </div>
                            <h3 style={{ fontSize: '0.9rem', fontWeight: 600, flex: 1, margin: 0 }}>
                                {filterCritical ? 'Critical Assets' : 'Monitored Assets Directory'}
                            </h3>
                            <span className="badge badge-neutral">{shown.length} assets</span>
                            {filterCritical && <button className="btn btn-ghost btn-sm" onClick={() => setFilterCritical(false)}>Show all</button>}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(310px, 1fr))', gap: 12 }}>
                            {loading ? (
                                <div className="card" style={{ padding: 40, textAlign: 'center', color: 'var(--text-muted)', gridColumn: '1/-1' }}>Loading…</div>
                            ) : shown.length === 0 ? (
                                <div style={{ gridColumn: '1/-1', textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
                                    {filterCritical ? 'No critical assets ✓' : 'No assets found'}
                                </div>
                            ) : shown.map(a => (
                                <AssetCard key={a.id} asset={a} onRefresh={refresh} onAnomalySimulated={onAnomaly} />
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <ChatWidget />
        </div>
    );
}
