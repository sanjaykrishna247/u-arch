import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    TrendingDown, CheckCircle2, AlertTriangle,
    ArrowRight, PiggyBank, Building2, IndianRupee, BarChart3,
    Calendar, Shield, Brain,
} from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
    PieChart, Pie, Legend,
} from 'recharts';
import Topbar from '../components/Topbar';
import RiskBadge, { getStatusInfo } from '../components/RiskBadge';
import { useRanking } from '../hooks/useAssets';
import api from '../api/axios';

export default function BudgetIntelligence() {
    const nav = useNavigate();
    const { ranking } = useRanking();
    const [budget, setBudget] = useState('15000000');
    const [aiPlan, setAiPlan] = useState<string | null>(null);
    const [loadingPlan, setLoadingPlan] = useState(false);

    // ── Derived data ────────────
    const budgetNum = parseInt(budget) || 0;
    const totalCost = ranking.reduce((s, a) => s + a.repair_cost, 0);
    const criticalAssets = ranking.filter(a => a.risk_score >= 60).sort((a, b) => b.risk_score - a.risk_score);
    const criticalCost = criticalAssets.reduce((s, a) => s + a.repair_cost, 0);

    // Budget allocation
    const withinBudget = criticalAssets.reduce<{ assets: typeof ranking; spent: number }>((acc, a) => {
        if (acc.spent + a.repair_cost <= budgetNum) {
            acc.assets.push(a);
            acc.spent += a.repair_cost;
        }
        return acc;
    }, { assets: [], spent: 0 });

    const remaining = budgetNum - withinBudget.spent;
    const riskBefore = ranking.length ? ranking.reduce((s, a) => s + a.risk_score, 0) / ranking.length : 0;
    const riskAfter = ranking.length ? ranking.filter(a => !withinBudget.assets.find(b => b.id === a.id)).reduce((s, a) => s + a.risk_score, 0) / Math.max(ranking.length - withinBudget.assets.length, 1) : 0;
    const riskReduction = ((riskBefore - riskAfter) / riskBefore * 100).toFixed(1);

    // Cost by asset type
    const costByType: Record<string, number> = {};
    ranking.forEach(a => { costByType[a.type] = (costByType[a.type] || 0) + a.repair_cost; });
    const costTypeData = Object.entries(costByType).map(([name, value]) => ({ name, value }));
    const typeColors = ['#7c3aed', '#3b82f6', '#22c55e', '#f97316'];

    // Per asset chart
    const assetCostData = criticalAssets.map(a => ({
        name: a.name.length > 18 ? a.name.substring(0, 18) + '…' : a.name,
        cost: a.repair_cost,
        risk: a.risk_score,
        fill: getStatusInfo(a.risk_score).color,
    }));

    // AI Planning
    const generatePlan = async () => {
        setLoadingPlan(true);
        try {
            const assetSummary = withinBudget.assets.map(a => `${a.name} (₹${(a.repair_cost / 100000).toFixed(1)}L, risk: ${a.risk_score.toFixed(0)})`).join(', ');
            const { data } = await api.post('/chat', {
                message: `You are a municipal infrastructure planning advisor. Given a government maintenance budget of ₹${(budgetNum / 100000).toFixed(0)} Lakhs, create a prioritized maintenance plan. Assets to repair: ${assetSummary}. Total system risk will reduce from ${riskBefore.toFixed(1)} to ${riskAfter.toFixed(1)}. Provide: 1) Phase-wise timeline (3 phases over 6 months), 2) Resource allocation, 3) Expected outcomes. Be concise and use bullet points.`,
            });
            setAiPlan(data.response);
        } catch {
            setAiPlan('Phase 1 (Month 1–2): Address highest-risk assets — ' + (withinBudget.assets[0]?.name || 'top priority') + '. Phase 2 (Month 3–4): Secondary repairs. Phase 3 (Month 5–6): Preventive maintenance and monitoring upgrades.');
        }
        setLoadingPlan(false);
    };

    useEffect(() => { if (ranking.length && !aiPlan) generatePlan(); }, [ranking.length]);

    const fmt = (n: number) => {
        if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
        if (n >= 100000) return `₹${(n / 100000).toFixed(1)} L`;
        return `₹${n.toLocaleString()}`;
    };

    return (
        <div style={{ minHeight: '100vh' }}>
            <Topbar title="Budget Intelligence" subtitle="Government fund allocation & maintenance planning" />

            <div style={{ padding: 20, display: 'flex', flexDirection: 'column', gap: 16 }}>

                {/* ── KPI Cards ──────────────── */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
                    {[
                        { label: 'Total Repair Cost', value: fmt(totalCost), icon: IndianRupee, color: 'var(--red)', sub: `${ranking.length} assets` },
                        { label: 'Critical Cost', value: fmt(criticalCost), icon: AlertTriangle, color: 'var(--orange)', sub: `${criticalAssets.length} critical assets` },
                        { label: 'Fund Allocated', value: fmt(budgetNum), icon: PiggyBank, color: 'var(--green)', sub: 'Government allocation' },
                        { label: 'Post-Repair Risk', value: `${riskReduction}%`, icon: TrendingDown, color: 'var(--accent)', sub: `${riskBefore.toFixed(0)} → ${riskAfter.toFixed(0)} avg` },
                    ].map((c, i) => (
                        <div key={c.label} className={`card anim-up d${i + 1}`} style={{ padding: '16px 18px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                                <div style={{ width: 30, height: 30, borderRadius: 8, background: `${c.color}12`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <c.icon size={14} color={c.color} />
                                </div>
                                <span style={{ fontSize: '0.64rem', color: 'var(--text-muted)', fontWeight: 500 }}>{c.label}</span>
                            </div>
                            <div className="mono" style={{ fontSize: '1.3rem', fontWeight: 800 }}>{c.value}</div>
                            <div style={{ fontSize: '0.58rem', color: 'var(--text-muted)', marginTop: 3 }}>{c.sub}</div>
                        </div>
                    ))}
                </div>

                {/* ── Budget Input + Results ──────── */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>

                    <div className="card" style={{ padding: '18px 20px' }}>
                        <h3 style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Building2 size={14} color="var(--accent)" /> Government Fund Allocation
                        </h3>
                        <div style={{ padding: '14px 16px', background: `var(--accent-muted)`, border: '1px solid var(--accent)30', borderRadius: 'var(--radius-sm)', marginBottom: 12 }}>
                            <div style={{ fontSize: '0.66rem', color: 'var(--text-secondary)', marginBottom: 6 }}>Available Maintenance Budget (₹)</div>
                            <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                <IndianRupee size={16} color="var(--accent-light)" />
                                <input
                                    type="number"
                                    value={budget}
                                    onChange={e => setBudget(e.target.value)}
                                    style={{ flex: 1, background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', padding: '8px 12px', color: 'var(--text-primary)', fontSize: '0.9rem', outline: 'none', fontFamily: "'JetBrains Mono', monospace", fontWeight: 600 }}
                                />
                            </div>
                            <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                                {[5000000, 10000000, 15000000, 25000000].map(v => (
                                    <button key={v} className="btn btn-ghost btn-sm" onClick={() => setBudget(String(v))} style={{ fontSize: '0.58rem' }}>
                                        {fmt(v)}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Results */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {[
                                { label: 'Repairable Assets', value: withinBudget.assets.length, color: 'var(--green)' },
                                { label: 'Estimated Spend', value: fmt(withinBudget.spent), color: 'var(--text-primary)' },
                                { label: 'Remaining Fund', value: fmt(remaining), color: remaining > 0 ? 'var(--green)' : 'var(--red)' },
                                { label: 'Risk Reduction', value: `${riskReduction}%`, color: 'var(--green)' },
                            ].map(r => (
                                <div key={r.label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
                                    <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{r.label}</span>
                                    <span className="mono" style={{ fontWeight: 700, color: r.color, fontSize: '0.82rem' }}>{r.value}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="card" style={{ padding: '18px 20px' }}>
                        <h3 style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <BarChart3 size={14} color="var(--orange)" /> Repair Cost by Asset (Critical)
                        </h3>
                        <ResponsiveContainer width="100%" height={220}>
                            <BarChart data={assetCostData} layout="vertical" margin={{ left: 10 }}>
                                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" horizontal={false} />
                                <XAxis type="number" tick={{ fill: 'var(--text-muted)', fontSize: 9 }} tickLine={false} axisLine={false} tickFormatter={(v: number) => fmt(v)} />
                                <YAxis type="category" dataKey="name" tick={{ fill: 'var(--text-secondary)', fontSize: 9 }} tickLine={false} axisLine={false} width={120} />
                                <Tooltip formatter={(v) => fmt(Number(v ?? 0))} />
                                <Bar dataKey="cost" name="Repair Cost" radius={[0, 4, 4, 0]}>
                                    {assetCostData.map((d, i) => <Cell key={i} fill={d.fill} />)}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* ── Priority Allocation + Cost by Type ──── */}
                <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr', gap: 12 }}>
                    <div className="card" style={{ padding: '18px 20px' }}>
                        <h3 style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <CheckCircle2 size={14} color="var(--green)" /> Priority Repair Queue
                        </h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                            {criticalAssets.map((a, i) => {
                                const included = withinBudget.assets.find(b => b.id === a.id);
                                return (
                                    <div key={a.id} className={`card ${included ? '' : ''}`} onClick={() => nav(`/assets/${a.id}`)} style={{ padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', opacity: included ? 1 : 0.5, borderLeft: included ? '3px solid var(--green)' : '3px solid var(--border-subtle)' }}>
                                        <span className="mono" style={{ fontWeight: 800, color: included ? 'var(--green)' : 'var(--text-muted)', width: 20 }}>{i + 1}</span>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontWeight: 600, fontSize: '0.78rem' }}>{a.name}</div>
                                            <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>{a.type} · {a.location}</div>
                                        </div>
                                        <span className="mono" style={{ fontSize: '0.78rem', fontWeight: 600 }}>{fmt(a.repair_cost)}</span>
                                        <RiskBadge score={a.risk_score} />
                                        {included && <CheckCircle2 size={14} color="var(--green)" />}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="card" style={{ padding: '18px 20px' }}>
                        <h3 style={{ fontSize: '0.82rem', fontWeight: 600, marginBottom: 14 }}>Cost Distribution by Type</h3>
                        <ResponsiveContainer width="100%" height={230}>
                            <PieChart>
                                <Pie data={costTypeData} cx="50%" cy="45%" innerRadius={55} outerRadius={80} dataKey="value" strokeWidth={0}>
                                    {costTypeData.map((_, i) => <Cell key={i} fill={typeColors[i % typeColors.length]} />)}
                                </Pie>
                                <Tooltip formatter={(v) => fmt(Number(v ?? 0))} />
                                <Legend verticalAlign="bottom" wrapperStyle={{ fontSize: '0.75rem', marginTop: 10 }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* ── AI Planning Intelligence ──────────── */}
                <div className="card anim-up d4" style={{
                    padding: 0,
                    overflow: 'hidden',
                    border: 'none',
                    background: 'var(--bg-surface)'
                }}>
                    <div style={{ padding: '20px 24px', display: 'flex', alignItems: 'center', gap: 14 }}>
                        <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--accent-muted)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Brain size={20} color="var(--accent)" />
                        </div>
                        <div>
                            <h3 style={{ fontSize: '1.05rem', fontWeight: 700, margin: 0, color: 'var(--text-primary)' }}>AI Maintenance Plan</h3>
                            <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: 2 }}>Phase-wise strategy · Powered by Local AI</div>
                        </div>
                        <div style={{ flex: 1 }} />
                        <button className="btn btn-sm" onClick={generatePlan} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 600 }}>
                            Regenerate
                        </button>
                    </div>

                    <div style={{ padding: '0 24px 24px 24px', fontSize: '0.85rem', lineHeight: 1.7, color: 'var(--text-secondary)' }}>
                        {loadingPlan ? (
                            <div className="anim-pulse" style={{ display: 'flex', alignItems: 'center', gap: 8, color: 'var(--accent)', background: 'var(--bg-card)', padding: '16px 20px', borderRadius: 'var(--radius)', border: '1px solid var(--border-subtle)' }}>
                                <div style={{ width: 14, height: 14, border: '2px solid var(--accent-muted)', borderTopColor: 'var(--accent)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                                Synthesizing optimized routing…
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
                                dangerouslySetInnerHTML={{ __html: (aiPlan || 'Click Regenerate to fetch AI insights.').replace(/\*\*(.*?)\*\*/g, '<strong style="color: var(--text-primary); font-weight: 700;">$1</strong>').replace(/Phase (\d+):/g, '<h4 style="color:var(--accent); font-size:1rem; margin-top:20px; margin-bottom: 8px; font-weight:700;">Phase $1</h4>').replace(/- /g, '<span style="color:var(--accent); margin-right:6px">•</span> ') }}
                            />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
