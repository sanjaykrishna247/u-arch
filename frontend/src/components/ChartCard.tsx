import {
    LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend,
} from 'recharts';
import type { Metric } from '../types/asset';

interface ChartCardProps {
    title: string;
    metrics: Metric[];
    lines?: { key: keyof Metric; color: string; label: string }[];
    height?: number;
    selector?: React.ReactNode;
}

const DEFAULTS: ChartCardProps['lines'] = [
    { key: 'health_score', color: '#22c55e', label: 'Health' },
    { key: 'risk_score', color: '#ef4444', label: 'Risk' },
];

export default function ChartCard({ title, metrics, lines = DEFAULTS, height = 260, selector }: ChartCardProps) {
    const data = metrics.map((m, i) => ({ ...m, label: `#${i + 1}` }));

    return (
        <div className="card" style={{ padding: '18px 20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                <h3 style={{ fontSize: '0.82rem', fontWeight: 600 }}>{title}</h3>
                {selector}
            </div>
            <div style={{ width: '100%', height }}>
                {data.length === 0 ? (
                    <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                        No data
                    </div>
                ) : (
                    <ResponsiveContainer>
                        <LineChart data={data}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-subtle)" vertical={false} />
                            <XAxis dataKey="label" tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
                            <YAxis domain={[0, 100]} tick={{ fill: 'var(--text-muted)', fontSize: 10 }} axisLine={false} tickLine={false} width={30} />
                            <Tooltip contentStyle={{ background: 'var(--bg-elevated)', border: '1px solid var(--border)', borderRadius: 'var(--radius-sm)', fontSize: '0.72rem' }} />
                            <Legend wrapperStyle={{ fontSize: '0.68rem', paddingTop: 6 }} iconType="circle" iconSize={6} />
                            {lines!.map(l => (
                                <Line key={String(l.key)} type="monotone" dataKey={String(l.key)} stroke={l.color} strokeWidth={2} dot={{ r: 2.5, fill: 'var(--bg-card)' }} activeDot={{ r: 5, strokeWidth: 0, fill: l.color }} name={l.label} />
                            ))}
                        </LineChart>
                    </ResponsiveContainer>
                )}
            </div>
        </div>
    );
}
