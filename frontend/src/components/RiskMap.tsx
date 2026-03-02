import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import { Eye, AlertTriangle } from 'lucide-react';
import L from 'leaflet';
import { getStatusInfo } from './RiskBadge';
import type { RankedAsset } from '../types/asset';
import 'leaflet/dist/leaflet.css';

interface RiskMapProps {
    assets: RankedAsset[];
    height?: string;
}

// Real Mumbai coordinates
const COORDS: Record<string, [number, number]> = {
    'Bandra-Worli Sea Link': [19.0380, 72.8162],
    'Powai Water Pump Station': [19.1176, 72.9060],
    'Andheri Grid Transformer T5': [19.1197, 72.8464],
    'Eastern Express Highway Flyover': [19.0596, 72.8895],
    'Thane Water Treatment Plant': [19.1860, 72.9640],
    'Dadar Power Distribution Hub': [19.0178, 72.8478],
    'Versova Stormwater Drain': [19.1360, 72.8120],
    'Goregaon-Mulund Link Road Bridge': [19.1550, 72.8700],
    'Tansa Dam Reservoir': [19.5280, 73.2980],
};

const CENTER: [number, number] = [19.1200, 72.9000];

function riskColor(risk: number): string {
    if (risk >= 75) return '#ef4444';
    if (risk >= 50) return '#f97316';
    if (risk >= 30) return '#eab308';
    return '#22c55e';
}

// Risk zone radius by asset type (meters)
function zoneRadius(type: string): number {
    switch (type) {
        case 'Dam': return 4000;
        case 'Bridge': return 1200;
        case 'Water Pump': return 600;
        case 'Transformer': return 350;
        default: return 500;
    }
}

function createPinIcon(risk: number, type: string): L.DivIcon {
    const color = riskColor(risk);
    const emoji = type === 'Bridge' ? '🌉' : type === 'Water Pump' ? '💧' : type === 'Dam' ? '🏗️' : '⚡';
    const showZone = true; // Show zone for all assets
    const radius = zoneRadius(type);
    const zoneLabel = radius >= 1000 ? `${(radius / 1000).toFixed(1)}km` : `${radius}m`;

    return L.divIcon({
        className: '',
        iconSize: [32, showZone ? 58 : 42],
        iconAnchor: [16, 42],
        popupAnchor: [0, -38],
        html: `
      <div style="position:relative;width:32px;height:${showZone ? 58 : 42}px;filter:drop-shadow(0 2px 4px rgba(0,0,0,0.5))">
        <svg width="32" height="42" viewBox="0 0 32 42">
          <path d="M16 0C7.16 0 0 7.16 0 16c0 11.2 16 26 16 26s16-14.8 16-26C32 7.16 24.84 0 16 0z" fill="${color}"/>
          <circle cx="16" cy="15" r="9" fill="#0e1015" opacity="0.6"/>
        </svg>
        <span style="position:absolute;top:7px;left:50%;transform:translateX(-50%);font-size:12px;line-height:1">${emoji}</span>
        <div style="position:absolute;top:44px;left:50%;transform:translateX(-50%);white-space:nowrap;background:rgba(0,0,0,0.75);color:${color};font-size:8px;font-weight:700;padding:1px 5px;border-radius:3px;border:1px solid ${color}40;font-family:monospace;letter-spacing:0.02em">${zoneLabel}</div>
      </div>
    `,
    });
}

// Haversine distance in km
function haversine(a: [number, number], b: [number, number]): number {
    const R = 6371;
    const dLat = (b[0] - a[0]) * Math.PI / 180;
    const dLon = (b[1] - a[1]) * Math.PI / 180;
    const t = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * Math.PI / 180) * Math.cos(b[0] * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(t), Math.sqrt(1 - t));
}

function findClusters(assets: RankedAsset[]): { center: [number, number]; count: number; names: string[] }[] {
    const critical = assets.filter(a => a.risk_score >= 50);
    const clusters: { center: [number, number]; count: number; names: string[] }[] = [];
    const used = new Set<string>();

    for (const a of critical) {
        if (used.has(a.name)) continue;
        const posA = COORDS[a.name];
        if (!posA) continue;
        const group = [a];
        for (const b of critical) {
            if (a.name === b.name || used.has(b.name)) continue;
            const posB = COORDS[b.name];
            if (!posB) continue;
            if (haversine(posA, posB) <= 3) group.push(b);
        }
        if (group.length >= 2) {
            group.forEach(g => used.add(g.name));
            const lat = group.reduce((s, g) => s + (COORDS[g.name]?.[0] ?? 0), 0) / group.length;
            const lon = group.reduce((s, g) => s + (COORDS[g.name]?.[1] ?? 0), 0) / group.length;
            clusters.push({ center: [lat, lon], count: group.length, names: group.map(g => g.name) });
        }
    }
    return clusters;
}

export default function RiskMap({ assets, height = '100%' }: RiskMapProps) {
    const navigate = useNavigate();
    const clusters = findClusters(assets);

    return (
        <div style={{ width: '100%', height, borderRadius: 'var(--radius-sm)', overflow: 'hidden', position: 'relative', zIndex: 0 }}>
            {/* Cluster Alert Overlay */}
            {clusters.length > 0 && (
                <div style={{
                    position: 'absolute', top: 10, right: 10, zIndex: 999,
                    padding: '8px 14px', borderRadius: 8,
                    background: 'var(--bg-card)', border: '1px solid var(--red)',
                    boxShadow: 'var(--shadow-md)',
                    display: 'flex', alignItems: 'center', gap: 6,
                    animation: 'pulse 2s ease-in-out infinite',
                }}>
                    <AlertTriangle size={14} color="var(--red)" />
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--red)' }}>
                        {clusters.length} Cluster Risk Alert{clusters.length > 1 ? 's' : ''}
                    </span>
                    <span style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>
                        ({clusters.reduce((s, c) => s + c.count, 0)} assets in proximity)
                    </span>
                </div>
            )}

            <MapContainer
                center={CENTER}
                zoom={11}
                style={{ width: '100%', height: '100%' }}
                zoomControl={false}
                attributionControl={false}
            >
                <TileLayer url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" />

                {/* Geo-fence risk zones */}
                {assets.map(a => {
                    const pos = COORDS[a.name];
                    if (!pos) return null;
                    const color = riskColor(a.risk_score);
                    return (
                        <Circle
                            key={`zone-${a.id}`}
                            center={pos}
                            radius={zoneRadius(a.type)}
                            pathOptions={{
                                color,
                                fillColor: color,
                                fillOpacity: 0.1,
                                weight: 1.5,
                                opacity: 0.4,
                                dashArray: '6 4',
                            }}
                        />
                    );
                })}

                {/* Cluster zones */}
                {clusters.map((c, i) => (
                    <Circle
                        key={`cluster-${i}`}
                        center={c.center}
                        radius={3000}
                        pathOptions={{
                            color: '#ef4444',
                            fillColor: '#ef4444',
                            fillOpacity: 0.05,
                            weight: 2,
                            opacity: 0.3,
                            dashArray: '10 6',
                        }}
                    />
                ))}

                {/* Asset markers */}
                {assets.map((a) => {
                    const pos = COORDS[a.name] || [
                        CENTER[0] + (Math.random() - 0.5) * 0.04,
                        CENTER[1] + (Math.random() - 0.5) * 0.04,
                    ];
                    const color = riskColor(a.risk_score);
                    const status = getStatusInfo(a.risk_score);

                    return (
                        <Marker
                            key={a.id}
                            position={pos as [number, number]}
                            icon={createPinIcon(a.risk_score, a.type)}
                        >
                            <Popup>
                                <div style={{ minWidth: 200, fontFamily: 'Inter, sans-serif' }}>
                                    <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 3, color: '#111' }}>
                                        {a.name}
                                    </div>
                                    <div style={{ fontSize: '0.72rem', color: '#666', marginBottom: 8 }}>
                                        {a.type} · {a.location}
                                    </div>
                                    <div style={{ display: 'flex', gap: 16, marginBottom: 10 }}>
                                        <div style={{ textAlign: 'center' }}>
                                            <div style={{ fontSize: '0.6rem', color: '#999', marginBottom: 2 }}>Health</div>
                                            <div style={{ fontSize: '1rem', fontWeight: 700, color: '#22c55e' }}>{a.health_score.toFixed(0)}</div>
                                        </div>
                                        <div style={{ textAlign: 'center' }}>
                                            <div style={{ fontSize: '0.6rem', color: '#999', marginBottom: 2 }}>Risk</div>
                                            <div style={{ fontSize: '1rem', fontWeight: 700, color }}>{a.risk_score.toFixed(0)}</div>
                                        </div>
                                        <div style={{ textAlign: 'center' }}>
                                            <div style={{ fontSize: '0.6rem', color: '#999', marginBottom: 2 }}>Status</div>
                                            <div style={{
                                                fontSize: '0.65rem', fontWeight: 600, padding: '2px 8px',
                                                borderRadius: 4, background: `${color}18`, color, marginTop: 2,
                                            }}>{status.label}</div>
                                        </div>
                                    </div>
                                    {a.risk_score >= 50 && (
                                        <div style={{ padding: '4px 8px', background: '#fef2f2', borderRadius: 4, fontSize: '0.65rem', color: '#991b1b', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 4 }}>
                                            <span style={{ fontSize: '0.7rem' }}>⚠</span> Risk zone: {zoneRadius(a.type).toLocaleString()}m radius
                                        </div>
                                    )}
                                    <button
                                        onClick={() => navigate(`/assets/${a.id}`)}
                                        style={{
                                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 5,
                                            width: '100%', padding: '7px 14px', fontSize: '0.75rem', fontWeight: 600,
                                            background: '#7c3aed', color: '#fff', border: 'none', borderRadius: 6,
                                            cursor: 'pointer',
                                        }}
                                    >
                                        <Eye size={13} /> View Details
                                    </button>
                                </div>
                            </Popup>
                        </Marker>
                    );
                })}
            </MapContainer>
        </div>
    );
}
