import { X } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import type { RankedAsset } from '../types/asset';

interface Props { ranking: RankedAsset[]; onClose: () => void; }

const COLORS = ['#22c55e', '#eab308', '#f97316', '#ef4444'];
const LABELS = ['Low', 'Warning', 'High', 'Severe'];

export default function AnalyticsModal({ ranking, onClose }: Props) {
    const b = [0, 0, 0, 0];
    ranking.forEach(a => { if (a.risk_score >= 75) b[3]++; else if (a.risk_score >= 50) b[2]++; else if (a.risk_score >= 30) b[1]++; else b[0]++; });
    const pie = LABELS.map((n, i) => ({ name: n, value: b[i] })).filter(d => d.value);
    const bar = ranking.map(a => ({ name: a.name.length > 10 ? a.name.slice(0, 10) + '…' : a.name, health: a.health_score, risk: a.risk_score }));

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content" onClick={e => e.stopPropagation()} style={{ padding: 0 }}>
                <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                        <h2 style={{ fontSize: '0.95rem', fontWeight: 700 }}>System Analytics</h2>
                        <p style={{ fontSize: '0.66rem', color: 'var(--text-muted)' }}>Risk & health overview</p>
                    </div>
                    <button onClick={onClose} style={{ background: 'var(--bg-card)', border: '1px solid var(--border-subtle)', borderRadius: 'var(--radius-sm)', padding: 6, cursor: 'pointer', color: 'var(--text-muted)' }}><X size={14} /></button>
                </div>
                <div style={{ padding: 20, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                    <div>
                        <h3 style={{ fontSize: '0.78rem', fontWeight: 600, marginBottom: 12 }}>Risk Distribution</h3>
                        <ResponsiveContainer width="100%" height={200}>
                            <PieChart><Pie data={pie} cx="50%" cy="50%" innerRadius={50} outerRadius={75} dataKey="value" strokeWidth={0}>
                                {pie.map((_, i) => <Cell key={i} fill={COLORS[LABELS.indexOf(pie[i].name)]} />)}
                            </Pie><Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.7rem' }} /></PieChart>
                        </ResponsiveContainer>
                        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
                            {LABELS.map((l, i) => <span key={l} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.6rem', color: 'var(--text-muted)' }}><span style={{ width: 6, height: 6, borderRadius: '50%', background: COLORS[i] }} />{l}: {b[i]}</span>)}
                        </div>
                    </div>
                    <div>
                        <h3 style={{ fontSize: '0.78rem', fontWeight: 600, marginBottom: 12 }}>Quick Stats</h3>
                        {[{ l: 'Total', v: ranking.length, c: 'var(--accent)' }, { l: 'Avg Health', v: (ranking.reduce((s, a) => s + a.health_score, 0) / (ranking.length || 1)).toFixed(1), c: 'var(--green)' }, { l: 'Avg Risk', v: (ranking.reduce((s, a) => s + a.risk_score, 0) / (ranking.length || 1)).toFixed(1), c: 'var(--red)' }].map(s => (
                            <div key={s.l} style={{ padding: '10px 12px', background: 'var(--bg-card)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)', marginBottom: 6, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>{s.l}</span>
                                <span className="mono" style={{ fontSize: '1rem', fontWeight: 700, color: s.c }}>{s.v}</span>
                            </div>
                        ))}
                    </div>
                </div>
                <div style={{ padding: '0 20px 20px' }}>
                    <h3 style={{ fontSize: '0.78rem', fontWeight: 600, marginBottom: 12 }}>Health vs Risk</h3>
                    <ResponsiveContainer width="100%" height={180}>
                        <BarChart data={bar}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                            <XAxis dataKey="name" tick={{ fill: 'var(--text-muted)', fontSize: 9 }} tickLine={false} axisLine={false} />
                            <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 9 }} tickLine={false} axisLine={false} />
                            <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.7rem' }} />
                            <Legend wrapperStyle={{ fontSize: '0.66rem' }} iconType="circle" iconSize={6} />
                            <Bar dataKey="health" fill="#22c55e" radius={[3, 3, 0, 0]} name="Health" />
                            <Bar dataKey="risk" fill="#ef4444" radius={[3, 3, 0, 0]} name="Risk" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
}
