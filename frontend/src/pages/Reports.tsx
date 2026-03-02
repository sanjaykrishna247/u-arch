import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    FileText, Calendar, AlertTriangle, Wrench, CheckCircle2,
    Clock, MapPin, Shield, Play, Eye, ChevronDown, ChevronUp,
    User, Clipboard, Activity, History, ArrowRight, X, Download,
} from 'lucide-react';
import Topbar from '../components/Topbar';
import { useRanking } from '../hooks/useAssets';
import { exportReportPdf } from '../utils/PdfExport';

/* ═══════════════════════════════════════════════════════════════════════
   DATA
   ═══════════════════════════════════════════════════════════════════════ */

interface PastIssue {
    issue: string;
    rectification: string;
    date: string;
}

interface Report {
    id: string;
    title: string;
    asset: string;
    assetId?: number;
    type: 'Inspection' | 'Maintenance' | 'Incident' | 'Compliance';
    priority: 'Critical' | 'High' | 'Medium' | 'Low';
    status: 'Completed' | 'In Progress' | 'Scheduled' | 'Overdue';
    date: string;
    lastInspection: string;
    assignee: string;
    currentIssue: string;
    previousReport: PastIssue[];
}

function generateReports(ranking: any[]): Report[] {
    return [
        {
            id: 'RPT-2026-0041', title: 'Emergency Structural Assessment',
            asset: ranking[0]?.name || 'Eastern Express Highway Flyover', assetId: ranking[0]?.id,
            type: 'Inspection', priority: 'Critical', status: 'In Progress',
            date: '2026-02-28', lastInspection: '2026-01-15', assignee: 'Dr. S. Raghavan',
            currentIssue: 'Vibration levels exceeded 60 Hz threshold on pylons 4 and 7. Immediate load test required. Traffic restricted to 2 lanes pending structural clearance.',
            previousReport: [
                { date: '2026-01-15', issue: 'Hairline cracks on expansion joint at pier 6', rectification: 'Epoxy injection grouting completed. Joint sealed with polyurethane sealant.' },
                { date: '2025-08-22', issue: 'Bearing pad displacement of 12mm at span 3', rectification: 'Bearing pads replaced with neoprene-teflon composite. Alignment restored.' },
                { date: '2025-03-10', issue: 'Surface spalling on deck slab — rebar exposure at 3 locations', rectification: 'Concrete patch repair with polymer-modified mortar. Anti-carbonation coating applied.' },
            ],
        },
        {
            id: 'RPT-2026-0040', title: 'Quarterly Grid Load Audit',
            asset: ranking[2]?.name || 'Goregaon-Mulund Link Road Bridge', assetId: ranking[2]?.id,
            type: 'Compliance', priority: 'High', status: 'Overdue',
            date: '2026-02-25', lastInspection: '2025-11-30', assignee: 'K. Menon',
            currentIssue: 'Load capacity at 96.8% — exceeds MSEDCL safety guideline of 90%. Transformer replacement or load-shedding required before monsoon season.',
            previousReport: [
                { date: '2025-11-30', issue: 'Power factor dropped to 0.84 on feeder line 3', rectification: 'Capacitor bank recalibrated. Power factor restored to 0.95.' },
                { date: '2025-08-15', issue: 'Harmonic distortion at 9.1% THD exceeding IEEE 519 limit', rectification: 'Active harmonic filter installed on main bus. THD reduced to 4.2%.' },
                { date: '2025-05-20', issue: 'Oil temperature in transformer T2 reached 78°C', rectification: 'Cooling fans serviced. Oil replaced with fresh insulating oil. Temperature stabilized at 58°C.' },
            ],
        },
        {
            id: 'RPT-2026-0039', title: 'Pump Bearing Replacement',
            asset: ranking[1]?.name || 'Bandra-Worli Sea Link', assetId: ranking[1]?.id,
            type: 'Maintenance', priority: 'High', status: 'Scheduled',
            date: '2026-03-02', lastInspection: '2026-01-28', assignee: 'P. Desai',
            currentIssue: 'Bearing wear detected via vibration analysis — amplitude 4.2mm/s (threshold: 3.5mm/s). Replacement parts ordered from Grundfos India. Scheduled downtime: 6 hours.',
            previousReport: [
                { date: '2026-01-28', issue: 'Seal leakage on pump #2 — flow loss of 8%', rectification: 'Mechanical seal replaced with silicon carbide variant. Leakage eliminated.' },
                { date: '2025-10-12', issue: 'Motor overheating — winding temperature 92°C', rectification: 'Motor rewound. Ventilation guards cleaned. Temperature stabilized at 68°C.' },
                { date: '2025-06-05', issue: 'Impeller cavitation — unusual noise and reduced head pressure', rectification: 'Impeller replaced. Suction pipe realigned to reduce air entrainment. Head pressure restored.' },
            ],
        },
        {
            id: 'RPT-2026-0038', title: 'Flood Risk Mitigation Review',
            asset: 'Versova Stormwater Drain',
            type: 'Inspection', priority: 'Medium', status: 'Completed',
            date: '2026-02-22', lastInspection: '2025-08-10', assignee: 'A. Kulkarni',
            currentIssue: 'Debris accumulation reducing flow capacity by 18%. Inlet grating corroded in 2 sections. Both issues rectified — flow capacity restored to 100%.',
            previousReport: [
                { date: '2025-08-10', issue: 'Silt deposit of 28cm blocking secondary outfall channel', rectification: 'Mechanical desilting completed. Channel capacity restored. CCTV survey confirmed clear passage.' },
                { date: '2025-02-18', issue: 'Structural crack in junction box JB-14 — water seepage during rains', rectification: 'Junction box repaired with fiber-reinforced concrete. Waterproof membrane applied.' },
                { date: '2024-09-05', issue: 'Manhole cover displacement at 3 locations — public safety risk', rectification: 'Heavy-duty ductile iron covers installed. Anti-theft locking mechanism added.' },
            ],
        },
        {
            id: 'RPT-2026-0037', title: 'Structural Load Test Certificate',
            asset: 'Goregaon-Mulund Link Road Bridge',
            type: 'Compliance', priority: 'High', status: 'In Progress',
            date: '2026-02-20', lastInspection: '2025-03-15', assignee: 'Civil Eng. Team B',
            currentIssue: 'BMCL mandated annual load test. 2 of 4 spans cleared so far. Span 3 showing 6mm deflection (limit: 8mm) — further monitoring required. Full report due March 15.',
            previousReport: [
                { date: '2025-03-15', issue: 'Pier cap crack width of 0.3mm at pier P5', rectification: 'Crack filled with epoxy resin injection. Carbon fiber wrap applied for strengthening.' },
                { date: '2024-03-12', issue: 'Drainage spout blockage causing water ponding on deck', rectification: 'All 24 drainage spouts cleaned and extended. Anti-clog mesh installed.' },
                { date: '2023-10-08', issue: 'Railing corrosion at chainage 450m — 3 panels weakened', rectification: 'Corroded panels replaced with galvanized steel. Full railing painted with anti-rust primer.' },
            ],
        },
        {
            id: 'RPT-2026-0036', title: 'Power Distribution Efficiency Audit',
            asset: 'Dadar Power Distribution Hub',
            type: 'Maintenance', priority: 'Low', status: 'Completed',
            date: '2026-02-18', lastInspection: '2025-12-05', assignee: 'R. Sharma',
            currentIssue: 'Power factor dropped to 0.82 due to aging capacitor bank. Replaced 600 kVAR bank — power factor restored to 0.96. THD reduced from 8.2% to 3.1%. No downtime. Cost: ₹1.2L.',
            previousReport: [
                { date: '2025-12-05', issue: 'Bus-bar insulation breakdown on LT panel — flashover risk', rectification: 'Insulation replaced with heat-shrink tubing. Panel cleaned. IR thermography confirmed safe temperatures.' },
                { date: '2025-07-20', issue: 'Earth fault relay tripping intermittently on feeder 4', rectification: 'Faulty CT replaced. Relay settings recalibrated. No nuisance tripping in 30-day test period.' },
                { date: '2025-02-10', issue: 'Cable joint failure at ring-main unit causing localized outage', rectification: 'Cable joint remade using heat-shrink technology. 48-hour soak test passed. Area supply restored.' },
            ],
        },
        {
            id: 'RPT-2026-0035', title: 'Corrosion Inspection Report',
            asset: 'Bandra-Worli Sea Link',
            type: 'Inspection', priority: 'Critical', status: 'Completed',
            date: '2026-02-15', lastInspection: '2025-08-20', assignee: 'Marine Eng. Division',
            currentIssue: 'Salt corrosion on 3 of 16 cable anchors. Protective coating degraded 40% on windward pylons. All anchors re-coated with epoxy zinc phosphate. Next inspection in 6 months.',
            previousReport: [
                { date: '2025-08-20', issue: 'Pitting corrosion on stay cables at deck anchorage zone', rectification: 'Cables cleaned with high-pressure freshwater wash. Zinc-rich primer applied. Protective wrapping installed.' },
                { date: '2025-02-12', issue: 'Concrete spalling on sea-facing pylon base due to chloride ingress', rectification: 'Damaged concrete removed. Migrating corrosion inhibitor applied. Patch repair with marine-grade concrete.' },
                { date: '2024-08-18', issue: 'Navigation light failure on pylon P4 — maritime safety hazard', rectification: 'LED navigation lights replaced. Solar backup power system installed. Tested with Mumbai Port Trust.' },
            ],
        },
        {
            id: 'RPT-2026-0034', title: 'Water Quality Compliance Test',
            asset: 'Thane Water Treatment Plant',
            type: 'Compliance', priority: 'Medium', status: 'Completed',
            date: '2026-02-12', lastInspection: '2025-11-12', assignee: 'Dr. N. Patil',
            currentIssue: 'Turbidity elevated at 2.1 NTU during peak hours. Chlorine residual inconsistent. Filtration optimized — post-correction: TDS 285 ppm, pH 7.2, Turbidity 1.4 NTU. CPHEEO certificate issued.',
            previousReport: [
                { date: '2025-11-12', issue: 'Coliform count exceeded BIS limit at outlet point 3', rectification: 'UV disinfection unit serviced. Chlorine dosing increased temporarily. Re-test confirmed zero coliform.' },
                { date: '2025-06-28', issue: 'Filter media clogging — reduced throughput by 22%', rectification: 'Sand filter backwashed. Anthracite media replaced in 2 of 6 filter beds. Flow rate restored.' },
                { date: '2025-01-15', issue: 'Alum dosing pump malfunction — flocculation inconsistent', rectification: 'Dosing pump motor replaced. Calibration verified. Jar test confirmed optimal coagulant dosage.' },
            ],
        },
        {
            id: 'RPT-2026-0033', title: 'Emergency Pump Failure',
            asset: 'Powai Water Pump Station',
            type: 'Incident', priority: 'Critical', status: 'Completed',
            date: '2026-02-10', lastInspection: '2026-01-05', assignee: 'Operations Team',
            currentIssue: 'Pump #3 motor seized at 89°C — bearing failure + coolant line blockage. Motor replaced within 4 hours. Coolant line flushed. Total supply disruption: 15 minutes.',
            previousReport: [
                { date: '2026-01-05', issue: 'VFD (Variable Frequency Drive) showing intermittent fault code E-07', rectification: 'Control board firmware updated. Input filter capacitors replaced. Fault not reproduced in 48-hour test.' },
                { date: '2025-09-18', issue: 'Suction pipe vibration causing foundation bolt loosening', rectification: 'Foundation bolts re-torqued to 180 Nm. Vibration dampeners installed. Alignment verified with laser.' },
                { date: '2025-04-22', issue: 'Check valve failure — reverse flow damaging pump impeller', rectification: 'Swing check valve replaced with spring-loaded non-return valve. Impeller inspected and cleared.' },
            ],
        },
        {
            id: 'RPT-2026-0032', title: 'Monthly Vibration Analysis',
            asset: 'Eastern Express Highway Flyover',
            type: 'Maintenance', priority: 'High', status: 'Overdue',
            date: '2026-02-05', lastInspection: '2026-01-05', assignee: 'Structural Health Unit',
            currentIssue: 'Vibration sensors 4 of 12 offline since Feb 1. Data collection incomplete. Sensor firmware update and recalibration required. Technician dispatch pending approval.',
            previousReport: [
                { date: '2026-01-05', issue: 'Resonance frequency shift detected at mid-span under heavy traffic', rectification: 'Data forwarded to IIT Bombay for analysis. Temporary speed limit of 40 km/h recommended and implemented.' },
                { date: '2025-10-10', issue: 'Accelerometer battery failure on 6 of 12 sensors', rectification: 'Batteries replaced with lithium-thionyl cells (10-year life). Wireless transmission verified.' },
                { date: '2025-06-15', issue: 'Data logger memory overflow — 2 weeks of readings lost', rectification: 'Logger storage upgraded to 32 GB. Automatic cloud backup configured via 4G module.' },
            ],
        },
    ];
}

/* ═══════════════════════════════════════════════════════════════════════
   CONFIG
   ═══════════════════════════════════════════════════════════════════════ */

const typeConfig: Record<string, { color: string; icon: typeof FileText }> = {
    Maintenance: { color: '#3b82f6', icon: Wrench },
    Inspection: { color: '#eab308', icon: Shield },
    Incident: { color: '#ef4444', icon: AlertTriangle },
    Compliance: { color: '#22c55e', icon: Clipboard },
};
const statusConfig: Record<string, { color: string; icon: typeof CheckCircle2 }> = {
    Completed: { color: '#22c55e', icon: CheckCircle2 },
    'In Progress': { color: '#7c3aed', icon: Clock },
    Scheduled: { color: '#3b82f6', icon: Calendar },
    Overdue: { color: '#ef4444', icon: AlertTriangle },
};
const prioColor: Record<string, string> = { Critical: '#ef4444', High: '#f97316', Medium: '#eab308', Low: '#22c55e' };

/* ═══════════════════════════════════════════════════════════════════════
   COMPONENT
   ═══════════════════════════════════════════════════════════════════════ */

export default function Reports() {
    const nav = useNavigate();
    const { ranking } = useRanking();
    const [filterType, setFilterType] = useState('All');
    const [filterStatus, setFilterStatus] = useState('All');
    const [expanded, setExpanded] = useState<string | null>(null);
    const [showHistory, setShowHistory] = useState<string | null>(null);
    const [simulating, setSimulating] = useState<string | null>(null);
    const [simResults, setSimResults] = useState<Record<string, { score: number; findings: string[] }>>({});

    const reports = generateReports(ranking);
    const filtered = reports.filter(r =>
        (filterType === 'All' || r.type === filterType) &&
        (filterStatus === 'All' || r.status === filterStatus)
    );

    const counts = { total: reports.length, overdue: 0, inProgress: 0, completed: 0 };
    reports.forEach(r => {
        if (r.status === 'Overdue') counts.overdue++;
        else if (r.status === 'In Progress') counts.inProgress++;
        else if (r.status === 'Completed') counts.completed++;
    });

    const runSim = (id: string) => {
        setSimulating(id);
        setTimeout(() => {
            const score = 35 + Math.floor(Math.random() * 50);
            const pool = [
                'Surface micro-cracks detected — Class II severity',
                'Bolt torque: 142 Nm — within specification',
                'Corrosion index: 14% — below 20% threshold',
                'Structural deflection: 1.8mm — within 3mm limit',
                'Grounding resistance: 0.4Ω — pass',
                'Insulation resistance: 280 MΩ — acceptable',
                'Flow rate deviation: +2.8% from baseline',
                'Coating thickness: 180μm — above 150μm minimum',
                'Vibration amplitude: 3.8 mm/s — elevated, flagged',
                'Load symmetry: 97.2% — pass',
                'Moisture ingress: Not detected',
                'Temperature differential: 8°C across joints — normal',
            ];
            const picks = [...new Set(Array.from({ length: 4 }, () => pool[Math.floor(Math.random() * pool.length)]))];
            setSimResults(p => ({ ...p, [id]: { score, findings: picks } }));
            setSimulating(null);
        }, 2500);
    };

    return (
        <div style={{ minHeight: '100vh' }}>
            <Topbar title="Reports" subtitle="Maintenance, inspection & compliance tracking" />

            <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 18 }}>

                {/* ── KPIs ──────────────────────────── */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
                    {[
                        { label: 'Total Reports', val: counts.total, icon: FileText, color: '#7c3aed' },
                        { label: 'Overdue', val: counts.overdue, icon: AlertTriangle, color: '#ef4444' },
                        { label: 'In Progress', val: counts.inProgress, icon: Clock, color: '#f97316' },
                        { label: 'Completed', val: counts.completed, icon: CheckCircle2, color: '#22c55e' },
                    ].map((c, i) => (
                        <div key={c.label} className={`card anim-up d${i + 1}`} style={{ padding: '18px 20px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                                <div style={{ width: 34, height: 34, borderRadius: 8, background: `${c.color}16`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <c.icon size={16} color={c.color} />
                                </div>
                                <span style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', fontWeight: 500 }}>{c.label}</span>
                            </div>
                            <div className="mono" style={{ fontSize: '1.6rem', fontWeight: 800 }}>{c.val}</div>
                        </div>
                    ))}
                </div>

                {/* ── Filters ──────────────────────── */}
                <div className="card" style={{ padding: '12px 18px', display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginRight: 4 }}>Type</span>
                    {['All', 'Maintenance', 'Inspection', 'Incident', 'Compliance'].map(t => {
                        const active = filterType === t;
                        return (
                            <button key={t} onClick={() => setFilterType(t)} style={{
                                padding: '5px 14px', borderRadius: 6, border: active ? 'none' : '1px solid var(--border-subtle)',
                                cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600,
                                background: active ? (t === 'All' ? '#7c3aed' : typeConfig[t]?.color || '#7c3aed') : 'transparent',
                                color: active ? '#fff' : 'var(--text-muted)', transition: 'all 0.15s',
                            }}>{t}</button>
                        );
                    })}
                    <div style={{ width: 1, height: 20, background: 'var(--border-subtle)', margin: '0 8px' }} />
                    <span style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-muted)', marginRight: 4 }}>Status</span>
                    {['All', 'Overdue', 'In Progress', 'Scheduled', 'Completed'].map(s => {
                        const active = filterStatus === s;
                        return (
                            <button key={s} onClick={() => setFilterStatus(s)} style={{
                                padding: '5px 14px', borderRadius: 6, border: active ? 'none' : '1px solid var(--border-subtle)',
                                cursor: 'pointer', fontSize: '0.78rem', fontWeight: 600,
                                background: active ? (s === 'All' ? '#7c3aed' : statusConfig[s]?.color || '#7c3aed') : 'transparent',
                                color: active ? '#fff' : 'var(--text-muted)', transition: 'all 0.15s',
                            }}>{s}</button>
                        );
                    })}
                </div>

                {/* ── Report Cards ─────────────────── */}
                {filtered.map(r => {
                    const tc = typeConfig[r.type];
                    const sc = statusConfig[r.status];
                    const TIcon = tc.icon;
                    const SIcon = sc.icon;
                    const isOpen = expanded === r.id;
                    const historyOpen = showHistory === r.id;
                    const sim = simResults[r.id];

                    return (
                        <div key={r.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>

                            {/* ── Header Row ──────── */}
                            <div
                                style={{ padding: '18px 22px', cursor: 'pointer' }}
                                onClick={() => setExpanded(isOpen ? null : r.id)}
                                onMouseEnter={e => (e.currentTarget.style.background = 'var(--bg-surface)')}
                                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                                    {/* Icon */}
                                    <div style={{ width: 42, height: 42, borderRadius: 10, background: `${tc.color}16`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                        <TIcon size={18} color={tc.color} />
                                    </div>

                                    {/* Title Block */}
                                    <div style={{ flex: 1 }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                                            <span style={{ fontSize: '1rem', fontWeight: 700 }}>{r.title}</span>
                                            <span className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{r.id}</span>
                                        </div>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 16, fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={12} /> {r.asset}</span>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><User size={12} /> {r.assignee}</span>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Calendar size={12} /> {r.date}</span>
                                        </div>
                                    </div>

                                    {/* Badges + Expand */}
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                        <span style={{ padding: '4px 12px', borderRadius: 6, background: `${tc.color}18`, color: tc.color, fontWeight: 700, fontSize: '0.78rem' }}>{r.type}</span>
                                        <span style={{ padding: '4px 12px', borderRadius: 6, background: `${sc.color}18`, color: sc.color, fontWeight: 700, fontSize: '0.78rem', display: 'flex', alignItems: 'center', gap: 4 }}>
                                            <SIcon size={12} /> {r.status}
                                        </span>
                                        <span style={{ padding: '4px 10px', borderRadius: 6, background: `${prioColor[r.priority]}14`, color: prioColor[r.priority], fontWeight: 700, fontSize: '0.75rem' }}>{r.priority}</span>
                                        {isOpen ? <ChevronUp size={18} color="var(--text-muted)" /> : <ChevronDown size={18} color="var(--text-muted)" />}
                                    </div>
                                </div>
                            </div>

                            {/* ── Expanded Content ──────── */}
                            {isOpen && (
                                <div style={{ borderTop: '1px solid var(--border-subtle)' }}>
                                    {/* Current Issue */}
                                    <div style={{ padding: '20px 22px', background: 'var(--bg-surface)' }}>
                                        <div style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 6, color: prioColor[r.priority] }}>
                                            <AlertTriangle size={15} /> Current Issue
                                        </div>
                                        <div style={{ fontSize: '0.92rem', color: 'var(--text-primary)', lineHeight: 1.8, padding: '14px 18px', background: 'var(--bg-card)', borderRadius: 'var(--radius-sm)', borderLeft: `4px solid ${prioColor[r.priority]}` }}>
                                            {r.currentIssue}
                                        </div>
                                        <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                                            <Clock size={13} /> Last Inspection: <b style={{ color: 'var(--text-secondary)' }}>{r.lastInspection}</b>
                                        </div>
                                    </div>

                                    {/* Actions Bar */}
                                    <div style={{ padding: '14px 22px', display: 'flex', gap: 10, borderTop: '1px solid var(--border-subtle)', borderBottom: '1px solid var(--border-subtle)', background: 'var(--bg-base)' }}>
                                        {r.assetId && (
                                            <button onClick={() => nav(`/assets/${r.assetId}`)} style={{ padding: '8px 18px', borderRadius: 8, border: '1px solid var(--border)', background: 'transparent', color: 'var(--text-primary)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                                                <Eye size={14} /> View Asset
                                            </button>
                                        )}
                                        <button
                                            onClick={() => setShowHistory(historyOpen ? null : r.id)}
                                            style={{ padding: '8px 18px', borderRadius: 8, border: 'none', background: '#3b82f6', color: '#fff', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}
                                        >
                                            <History size={14} /> {historyOpen ? 'Hide' : 'View'} Previous Reports
                                        </button>
                                        <button
                                            onClick={() => runSim(r.id)}
                                            disabled={simulating === r.id}
                                            style={{ padding: '8px 18px', borderRadius: 8, border: 'none', background: '#7c3aed', color: '#fff', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6, opacity: simulating === r.id ? 0.5 : 1 }}
                                        >
                                            <Play size={13} /> {simulating === r.id ? 'Simulating…' : 'Simulate Inspection'}
                                        </button>
                                        <button
                                            onClick={() => exportReportPdf({ ...r, simulationResult: sim || undefined })}
                                            style={{ padding: '8px 18px', borderRadius: 8, border: 'none', background: '#16a34a', color: '#fff', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}
                                        >
                                            <Download size={13} /> Download PDF
                                        </button>
                                    </div>

                                    {/* Simulation Result */}
                                    {sim && (
                                        <div style={{ padding: '16px 22px', background: `${sim.score >= 60 ? '#22c55e' : '#f97316'}08`, borderBottom: '1px solid var(--border-subtle)' }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                                                <Shield size={16} color={sim.score >= 60 ? '#22c55e' : '#f97316'} />
                                                <span style={{ fontSize: '0.92rem', fontWeight: 700 }}>Simulation Result</span>
                                                <span className="mono" style={{ fontSize: '1rem', fontWeight: 800, color: sim.score >= 60 ? '#22c55e' : '#f97316' }}>{sim.score}/100</span>
                                                <span style={{ padding: '3px 10px', borderRadius: 5, fontWeight: 700, fontSize: '0.78rem', background: `${sim.score >= 60 ? '#22c55e' : '#f97316'}20`, color: sim.score >= 60 ? '#22c55e' : '#f97316' }}>
                                                    {sim.score >= 60 ? 'Pass' : 'Needs Attention'}
                                                </span>
                                                <div style={{ flex: 1 }} />
                                                <button onClick={() => setSimResults(p => { const n = { ...p }; delete n[r.id]; return n; })} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', padding: 4 }}><X size={14} /></button>
                                            </div>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                                                {sim.findings.map((f, i) => (
                                                    <div key={i} style={{ padding: '8px 14px', background: 'var(--bg-card)', borderRadius: 6, fontSize: '0.85rem', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', gap: 8 }}>
                                                        <Activity size={12} color="var(--accent)" /> {f}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* Previous Reports History */}
                                    {historyOpen && (
                                        <div style={{ padding: '20px 22px', background: 'var(--bg-surface)' }}>
                                            <div style={{ fontSize: '0.92rem', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <History size={16} color="#3b82f6" /> Previous Inspection Reports
                                            </div>
                                            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                                                {r.previousReport.map((pr, i) => (
                                                    <div key={i} style={{ padding: '16px 20px', background: 'var(--bg-card)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-subtle)' }}>
                                                        {/* Date Header */}
                                                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                                                            <Calendar size={13} color="var(--accent)" />
                                                            <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)' }}>Inspection — {pr.date}</span>
                                                        </div>

                                                        {/* Issue */}
                                                        <div style={{ marginBottom: 12, padding: '12px 16px', background: '#ef444410', borderRadius: 8, borderLeft: '4px solid #ef4444' }}>
                                                            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#ef4444', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                                                                <AlertTriangle size={13} /> Issue Found
                                                            </div>
                                                            <div style={{ fontSize: '0.88rem', color: 'var(--text-primary)', lineHeight: 1.7 }}>
                                                                {pr.issue}
                                                            </div>
                                                        </div>

                                                        {/* Rectification */}
                                                        <div style={{ padding: '12px 16px', background: '#22c55e10', borderRadius: 8, borderLeft: '4px solid #22c55e' }}>
                                                            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#22c55e', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                                                                <CheckCircle2 size={13} /> Rectification Done
                                                            </div>
                                                            <div style={{ fontSize: '0.88rem', color: 'var(--text-primary)', lineHeight: 1.7 }}>
                                                                {pr.rectification}
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
