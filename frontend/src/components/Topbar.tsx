import { useState, useRef, useEffect } from 'react';
import { Search, Bell, X, AlertTriangle, CheckCircle2, Clock, Info } from 'lucide-react';

interface TopbarProps {
    title: string;
    subtitle?: string;
}

const NOTIFICATIONS = [
    { id: 1, type: 'critical', title: 'High Vibration Alert', body: 'Eastern Express Highway Flyover — vibration exceeded 60 Hz threshold', time: '2 min ago', icon: AlertTriangle },
    { id: 2, type: 'warning', title: 'Transformer Overload Warning', body: 'Andheri Grid Transformer T5 load at 96.8%', time: '15 min ago', icon: AlertTriangle },
    { id: 3, type: 'success', title: 'Maintenance Completed', body: 'Dadar Power Distribution Hub — capacitor bank replaced', time: '1 hr ago', icon: CheckCircle2 },
    { id: 4, type: 'info', title: 'Inspection Scheduled', body: 'Bandra-Worli Sea Link — corrosion re-inspection on Mar 15', time: '3 hr ago', icon: Clock },
    { id: 5, type: 'warning', title: 'Water Quality Notice', body: 'Thane Treatment Plant TDS rising — currently 285 ppm', time: '5 hr ago', icon: Info },
];

const typeColor: Record<string, string> = {
    critical: 'var(--red)',
    warning: 'var(--orange)',
    success: 'var(--green)',
    info: 'var(--blue)',
};

export default function Topbar({ title, subtitle }: TopbarProps) {
    const [open, setOpen] = useState(false);
    const [dismissed, setDismissed] = useState<number[]>([]);
    const ref = useRef<HTMLDivElement>(null);

    const active = NOTIFICATIONS.filter(n => !dismissed.includes(n.id));

    useEffect(() => {
        const handler = (e: MouseEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
        };
        document.addEventListener('mousedown', handler);
        return () => document.removeEventListener('mousedown', handler);
    }, []);

    return (
        <header
            style={{
                height: 'var(--topbar-h)',
                background: 'var(--bg-surface)',
                borderBottom: '1px solid var(--border-subtle)',
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '0 24px',
                position: 'sticky', top: 0, zIndex: 40,
            }}
        >
            <div>
                <h1 style={{ fontSize: '0.92rem', fontWeight: 600, lineHeight: 1.2 }}>{title}</h1>
                {subtitle && <p style={{ fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: 1 }}>{subtitle}</p>}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    background: 'var(--bg-card)', border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-sm)', padding: '6px 12px', width: 200,
                }}>
                    <Search size={13} color="var(--text-muted)" />
                    <input placeholder="Search…" style={{
                        background: 'transparent', border: 'none', outline: 'none',
                        color: 'var(--text-primary)', fontSize: '0.75rem', width: '100%',
                    }} />
                </div>

                {/* Notification Bell */}
                <div ref={ref} style={{ position: 'relative' }}>
                    <button
                        onClick={() => setOpen(!open)}
                        style={{
                            width: 32, height: 32, borderRadius: 'var(--radius-sm)',
                            border: '1px solid var(--border-subtle)',
                            background: open ? 'var(--bg-elevated)' : 'var(--bg-card)',
                            color: 'var(--text-muted)', display: 'flex',
                            alignItems: 'center', justifyContent: 'center',
                            cursor: 'pointer', position: 'relative',
                        }}
                    >
                        <Bell size={14} />
                        {active.length > 0 && (
                            <span style={{
                                position: 'absolute', top: 3, right: 3,
                                width: 7, height: 7, background: 'var(--red)',
                                borderRadius: '50%', border: '1.5px solid var(--bg-surface)',
                            }} />
                        )}
                    </button>

                    {open && (
                        <div style={{
                            position: 'absolute', top: 40, right: 0, width: 360,
                            background: 'var(--bg-card)', border: '1px solid var(--border)',
                            borderRadius: 'var(--radius)', boxShadow: 'var(--shadow-lg)',
                            overflow: 'hidden', zIndex: 100,
                        }}>
                            <div style={{
                                padding: '12px 16px',
                                borderBottom: '1px solid var(--border-subtle)',
                                display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                            }}>
                                <span style={{ fontWeight: 600, fontSize: '0.82rem' }}>Notifications</span>
                                <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>{active.length} unread</span>
                            </div>
                            <div style={{ maxHeight: 380, overflowY: 'auto' }}>
                                {active.length === 0 ? (
                                    <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.72rem' }}>
                                        All caught up! No new notifications.
                                    </div>
                                ) : active.map(n => (
                                    <div key={n.id} style={{
                                        padding: '10px 16px', display: 'flex', gap: 10,
                                        borderBottom: '1px solid var(--border-subtle)',
                                        transition: 'background 0.15s',
                                        cursor: 'default',
                                    }}
                                        onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-surface)')}
                                        onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                                    >
                                        <div style={{
                                            width: 28, height: 28, borderRadius: 6,
                                            background: `${typeColor[n.type]}12`,
                                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                                            flexShrink: 0, marginTop: 2,
                                        }}>
                                            <n.icon size={13} color={typeColor[n.type]} />
                                        </div>
                                        <div style={{ flex: 1 }}>
                                            <div style={{ fontWeight: 600, fontSize: '0.72rem', marginBottom: 2 }}>{n.title}</div>
                                            <div style={{ fontSize: '0.65rem', color: 'var(--text-secondary)', lineHeight: 1.5 }}>{n.body}</div>
                                            <div style={{ fontSize: '0.58rem', color: 'var(--text-muted)', marginTop: 3 }}>{n.time}</div>
                                        </div>
                                        <button
                                            onClick={e => { e.stopPropagation(); setDismissed(p => [...p, n.id]); }}
                                            style={{
                                                background: 'none', border: 'none',
                                                color: 'var(--text-muted)', cursor: 'pointer',
                                                padding: 2, flexShrink: 0,
                                            }}
                                        >
                                            <X size={11} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div style={{
                    width: 30, height: 30, borderRadius: '50%',
                    background: 'var(--accent)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.65rem', fontWeight: 700, color: '#fff',
                }}>US</div>
            </div>
        </header>
    );
}
