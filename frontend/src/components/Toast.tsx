import { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle, X } from 'lucide-react';

interface Props { message: string; type: 'danger' | 'success'; onClose: () => void; }

export default function Toast({ message, type, onClose }: Props) {
    const [vis, setVis] = useState(true);
    useEffect(() => { const t = setTimeout(() => { setVis(false); setTimeout(onClose, 250); }, 4000); return () => clearTimeout(t); }, [onClose]);
    const Icon = type === 'danger' ? AlertTriangle : CheckCircle;
    const c = type === 'danger' ? 'var(--red)' : 'var(--green)';
    return (
        <div className={`toast toast-${type}`} style={{ opacity: vis ? 1 : 0, transform: vis ? 'translateX(0)' : 'translateX(40px)', transition: 'all 0.25s' }}>
            <Icon size={16} color={c} />
            <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.78rem', fontWeight: 600 }}>{type === 'danger' ? 'Anomaly Alert' : 'Success'}</div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-secondary)', marginTop: 1 }}>{message}</div>
            </div>
            <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', padding: 2 }}><X size={12} /></button>
        </div>
    );
}
