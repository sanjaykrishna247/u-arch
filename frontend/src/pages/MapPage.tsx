import Topbar from '../components/Topbar';
import RiskMap from '../components/RiskMap';
import { useRanking } from '../hooks/useAssets';

export default function MapPage() {
    const { ranking } = useRanking();

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Topbar title="Risk Map" subtitle="Geographic asset risk visualization" />
            <div style={{ flex: 1, padding: 20 }}>
                <div className="card" style={{ height: 'calc(100vh - var(--topbar-h) - 40px)', padding: '18px 20px', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                        <h3 style={{ fontSize: '0.82rem', fontWeight: 600 }}>Smart City Risk Map</h3>
                        <div style={{ display: 'flex', gap: 8 }}>
                            {[{ c: 'var(--green)', l: 'OK' }, { c: 'var(--yellow)', l: 'Warn' }, { c: 'var(--orange)', l: 'High' }, { c: 'var(--red)', l: 'Severe' }].map(x => (
                                <span key={x.l} style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: '0.58rem', color: 'var(--text-muted)' }}>
                                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: x.c }} /> {x.l}
                                </span>
                            ))}
                        </div>
                    </div>
                    <div style={{ flex: 1 }}>
                        <RiskMap assets={ranking} />
                    </div>
                </div>
            </div>
        </div>
    );
}
