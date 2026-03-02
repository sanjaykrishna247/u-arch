import { useState } from 'react';
import {
    CalendarDays, ChevronLeft, ChevronRight, AlertTriangle, CheckCircle2,
    Clock, Wrench, Shield, Clipboard, MapPin, FileText,
} from 'lucide-react';
import Topbar from '../components/Topbar';

/* ═══════════════ Calendar Data ═══════════════ */

interface ScheduleItem {
    title: string;
    asset: string;
    type: 'inspection' | 'maintenance' | 'compliance' | 'incident';
    status: 'completed' | 'scheduled' | 'overdue' | 'in-progress';
    assignee: string;
}

const typeConfig = {
    inspection: { color: '#eab308', icon: Shield, label: 'Inspection' },
    maintenance: { color: '#3b82f6', icon: Wrench, label: 'Maintenance' },
    compliance: { color: '#22c55e', icon: Clipboard, label: 'Compliance' },
    incident: { color: '#ef4444', icon: AlertTriangle, label: 'Incident' },
};

const statusConfig = {
    completed: { color: '#22c55e', label: 'Completed' },
    scheduled: { color: '#3b82f6', label: 'Scheduled' },
    overdue: { color: '#ef4444', label: 'Overdue' },
    'in-progress': { color: '#7c3aed', label: 'In Progress' },
};

// Generate schedule items for a month
function getScheduleForMonth(year: number, month: number): Record<number, ScheduleItem[]> {
    const schedule: Record<number, ScheduleItem[]> = {};

    const items: [number, ScheduleItem][] = [
        [2, { title: 'Pump Bearing Replacement', asset: 'Bandra-Worli Sea Link', type: 'maintenance', status: 'scheduled', assignee: 'P. Desai' }],
        [3, { title: 'Vibration Analysis', asset: 'Eastern Express Highway Flyover', type: 'inspection', status: 'overdue', assignee: 'Structural Health Unit' }],
        [5, { title: 'Structural Assessment', asset: 'Eastern Express Highway Flyover', type: 'inspection', status: 'overdue', assignee: 'Dr. S. Raghavan' }],
        [5, { title: 'Grid Load Compliance Check', asset: 'Andheri Grid Transformer T5', type: 'compliance', status: 'overdue', assignee: 'K. Menon' }],
        [8, { title: 'Corrosion Re-inspection', asset: 'Bandra-Worli Sea Link', type: 'inspection', status: 'scheduled', assignee: 'Marine Eng. Division' }],
        [10, { title: 'Emergency Pump Review', asset: 'Powai Water Pump Station', type: 'incident', status: 'completed', assignee: 'Operations Team' }],
        [11, { title: 'Water Quality Sampling', asset: 'Thane Water Treatment Plant', type: 'compliance', status: 'scheduled', assignee: 'Dr. N. Patil' }],
        [12, { title: 'Power Factor Audit', asset: 'Dadar Power Distribution Hub', type: 'compliance', status: 'completed', assignee: 'R. Sharma' }],
        [14, { title: 'Stormwater Drain Clearance', asset: 'Versova Stormwater Drain', type: 'maintenance', status: 'scheduled', assignee: 'A. Kulkarni' }],
        [15, { title: 'Structural Load Test', asset: 'Goregaon-Mulund Link Road Bridge', type: 'compliance', status: 'in-progress', assignee: 'Civil Eng. Team B' }],
        [15, { title: 'Dam Spillway Inspection', asset: 'Tansa Dam Reservoir', type: 'inspection', status: 'in-progress', assignee: 'Dam Safety Division' }],
        [18, { title: 'Sensor Array Recalibration', asset: 'Eastern Express Highway Flyover', type: 'maintenance', status: 'scheduled', assignee: 'Structural Health Unit' }],
        [19, { title: 'Transformer Oil Analysis', asset: 'Andheri Grid Transformer T5', type: 'maintenance', status: 'scheduled', assignee: 'K. Menon' }],
        [20, { title: 'Dam Gate Mechanism Servicing', asset: 'Tansa Dam Reservoir', type: 'maintenance', status: 'scheduled', assignee: 'Hydraulics Team' }],
        [22, { title: 'Flood Risk Pre-monsoon Review', asset: 'Versova Stormwater Drain', type: 'inspection', status: 'scheduled', assignee: 'A. Kulkarni' }],
        [24, { title: 'Bridge Deck Waterproofing', asset: 'Bandra-Worli Sea Link', type: 'maintenance', status: 'scheduled', assignee: 'Marine Eng. Division' }],
        [25, { title: 'Quarterly Water Quality Test', asset: 'Thane Water Treatment Plant', type: 'compliance', status: 'scheduled', assignee: 'Dr. N. Patil' }],
        [26, { title: 'Pump Efficiency Audit', asset: 'Powai Water Pump Station', type: 'compliance', status: 'scheduled', assignee: 'Operations Team' }],
        [28, { title: 'Dam Reservoir Level Monitoring', asset: 'Tansa Dam Reservoir', type: 'inspection', status: 'scheduled', assignee: 'Dam Safety Division' }],
    ];

    items.forEach(([day, item]) => {
        if (!schedule[day]) schedule[day] = [];
        schedule[day].push(item);
    });

    return schedule;
}

/* ═══════════════ Component ═══════════════ */

export default function MaintenanceCalendar() {
    const now = new Date();
    const [year, setYear] = useState(now.getFullYear());
    const [month, setMonth] = useState(now.getMonth());
    const [selectedDay, setSelectedDay] = useState<number | null>(now.getDate());

    const schedule = getScheduleForMonth(year, month);

    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const firstDay = new Date(year, month, 1).getDay();
    const monthName = new Date(year, month).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

    const prevMonth = () => { if (month === 0) { setMonth(11); setYear(y => y - 1); } else setMonth(m => m - 1); setSelectedDay(null); };
    const nextMonth = () => { if (month === 11) { setMonth(0); setYear(y => y + 1); } else setMonth(m => m + 1); setSelectedDay(null); };

    const today = now.getDate();
    const isCurrentMonth = year === now.getFullYear() && month === now.getMonth();
    const dayItems = selectedDay ? (schedule[selectedDay] || []) : [];

    // Stats
    const allItems = Object.values(schedule).flat();
    const stats = { total: allItems.length, overdue: allItems.filter(i => i.status === 'overdue').length, scheduled: allItems.filter(i => i.status === 'scheduled').length, completed: allItems.filter(i => i.status === 'completed').length };

    return (
        <div style={{ minHeight: '100vh' }}>
            <Topbar title="Maintenance Scheduler" subtitle="Calendar view of inspections, maintenance & compliance" />

            <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 16 }}>

                {/* Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
                    {[
                        { label: 'This Month', val: stats.total, icon: CalendarDays, color: '#7c3aed' },
                        { label: 'Overdue', val: stats.overdue, icon: AlertTriangle, color: '#ef4444' },
                        { label: 'Scheduled', val: stats.scheduled, icon: Clock, color: '#3b82f6' },
                        { label: 'Completed', val: stats.completed, icon: CheckCircle2, color: '#22c55e' },
                    ].map((c, i) => (
                        <div key={c.label} className={`card anim-up d${i + 1}`} style={{ padding: '16px 18px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                                <div style={{ width: 30, height: 30, borderRadius: 7, background: `${c.color}14`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <c.icon size={14} color={c.color} />
                                </div>
                                <span style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{c.label}</span>
                            </div>
                            <div className="mono" style={{ fontSize: '1.5rem', fontWeight: 800 }}>{c.val}</div>
                        </div>
                    ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 14, alignItems: 'start' }}>

                    {/* Calendar Grid */}
                    <div className="card" style={{ padding: '18px 20px' }}>
                        {/* Header */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                            <button onClick={prevMonth} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 6, padding: '6px 10px', color: 'var(--text-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                                <ChevronLeft size={16} />
                            </button>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>{monthName}</h3>
                            <button onClick={nextMonth} style={{ background: 'var(--bg-surface)', border: '1px solid var(--border-subtle)', borderRadius: 6, padding: '6px 10px', color: 'var(--text-primary)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                                <ChevronRight size={16} />
                            </button>
                        </div>

                        {/* Day headers */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2, marginBottom: 4 }}>
                            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                                <div key={d} style={{ textAlign: 'center', fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', padding: '6px 0' }}>{d}</div>
                            ))}
                        </div>

                        {/* Days grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 2 }}>
                            {Array.from({ length: firstDay }).map((_, i) => <div key={`empty-${i}`} />)}
                            {Array.from({ length: daysInMonth }, (_, i) => i + 1).map(day => {
                                const items = schedule[day] || [];
                                const isToday = isCurrentMonth && day === today;
                                const isSelected = day === selectedDay;
                                const hasOverdue = items.some(item => item.status === 'overdue');

                                return (
                                    <div
                                        key={day}
                                        onClick={() => setSelectedDay(day === selectedDay ? null : day)}
                                        style={{
                                            padding: '8px 4px',
                                            borderRadius: 8,
                                            cursor: 'pointer',
                                            textAlign: 'center',
                                            background: isSelected ? '#7c3aed' : isToday ? 'var(--bg-elevated)' : 'transparent',
                                            border: isToday && !isSelected ? '1px solid var(--accent)' : '1px solid transparent',
                                            transition: 'all 0.15s',
                                            minHeight: 52,
                                        }}
                                        onMouseEnter={e => { if (!isSelected) e.currentTarget.style.background = 'var(--bg-surface)'; }}
                                        onMouseLeave={e => { if (!isSelected) e.currentTarget.style.background = isToday ? 'var(--bg-elevated)' : 'transparent'; }}
                                    >
                                        <div style={{
                                            fontSize: '0.82rem', fontWeight: isToday ? 700 : 500,
                                            color: isSelected ? '#fff' : isToday ? 'var(--accent)' : 'var(--text-primary)',
                                            marginBottom: 4,
                                        }}>{day}</div>

                                        {items.length > 0 && (
                                            <div style={{ display: 'flex', justifyContent: 'center', gap: 2, flexWrap: 'wrap' }}>
                                                {items.slice(0, 3).map((item, j) => (
                                                    <span key={j} style={{
                                                        width: 6, height: 6, borderRadius: '50%',
                                                        background: hasOverdue && item.status === 'overdue' ? '#ef4444' : statusConfig[item.status].color,
                                                    }} />
                                                ))}
                                                {items.length > 3 && (
                                                    <span style={{ fontSize: '0.5rem', color: isSelected ? '#ddd' : 'var(--text-muted)' }}>+{items.length - 3}</span>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>

                        {/* Legend */}
                        <div style={{ marginTop: 14, display: 'flex', gap: 14, justifyContent: 'center' }}>
                            {Object.entries(statusConfig).map(([key, val]) => (
                                <span key={key} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.7rem', color: 'var(--text-muted)' }}>
                                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: val.color }} /> {val.label}
                                </span>
                            ))}
                        </div>
                    </div>

                    {/* Day Detail Sidebar */}
                    <div className="card" style={{ padding: '18px 20px', position: 'sticky', top: 80 }}>
                        <h4 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                            <CalendarDays size={15} color="var(--accent)" />
                            {selectedDay ? `${monthName.split(' ')[0]} ${selectedDay}` : 'Select a day'}
                        </h4>

                        {selectedDay && dayItems.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '30px 10px', color: 'var(--text-muted)' }}>
                                <CalendarDays size={24} style={{ opacity: 0.2, marginBottom: 8 }} />
                                <p style={{ fontSize: '0.82rem' }}>No work orders for this day</p>
                            </div>
                        )}

                        {dayItems.map((item, i) => {
                            const tc = typeConfig[item.type];
                            const sc = statusConfig[item.status];
                            const TIcon = tc.icon;
                            return (
                                <div key={i} style={{ padding: '12px 14px', background: 'var(--bg-surface)', borderRadius: 'var(--radius-sm)', marginBottom: 8, border: '1px solid var(--border-subtle)', borderLeft: `3px solid ${sc.color}` }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                                        <TIcon size={13} color={tc.color} />
                                        <span style={{ fontSize: '0.7rem', padding: '1px 7px', borderRadius: 3, background: `${tc.color}18`, color: tc.color, fontWeight: 600 }}>{tc.label}</span>
                                        <span style={{ fontSize: '0.7rem', padding: '1px 7px', borderRadius: 3, background: `${sc.color}18`, color: sc.color, fontWeight: 600 }}>{sc.label}</span>
                                    </div>
                                    <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: 4 }}>{item.title}</div>
                                    <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 4, marginBottom: 3 }}>
                                        <MapPin size={11} /> {item.asset}
                                    </div>
                                    <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                                        Assignee: <b style={{ color: 'var(--text-secondary)' }}>{item.assignee}</b>
                                    </div>
                                </div>
                            );
                        })}

                        {!selectedDay && (
                            <div style={{ textAlign: 'center', padding: '30px 10px', color: 'var(--text-muted)' }}>
                                <CalendarDays size={24} style={{ opacity: 0.2, marginBottom: 8 }} />
                                <p style={{ fontSize: '0.82rem' }}>Click a day to view work orders</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
