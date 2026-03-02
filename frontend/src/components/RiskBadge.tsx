import { AlertTriangle, AlertCircle, CheckCircle, ShieldAlert } from 'lucide-react';

interface RiskBadgeProps {
    score: number;
    size?: 'sm' | 'md';
    showLabel?: boolean;
}

export function getStatusInfo(score: number) {
    if (score >= 75) return { label: 'Severe', cls: 'badge-severe', color: 'var(--red)', icon: AlertTriangle };
    if (score >= 50) return { label: 'High', cls: 'badge-high', color: 'var(--orange)', icon: AlertCircle };
    if (score >= 30) return { label: 'Warning', cls: 'badge-warning', color: 'var(--yellow)', icon: ShieldAlert };
    return { label: 'Healthy', cls: 'badge-healthy', color: 'var(--green)', icon: CheckCircle };
}

export function healthColor(score: number) {
    if (score < 30) return 'var(--red)';
    if (score < 50) return 'var(--orange)';
    if (score < 70) return 'var(--yellow)';
    return 'var(--green)';
}

export default function RiskBadge({ score, size = 'sm', showLabel = true }: RiskBadgeProps) {
    const { label, cls, icon: Icon } = getStatusInfo(score);
    const px = size === 'md' ? '4px 10px' : '3px 8px';
    const fs = size === 'md' ? '0.72rem' : '0.68rem';

    return (
        <span className={`badge ${cls}`} style={{ padding: px, fontSize: fs }}>
            <Icon size={size === 'md' ? 13 : 11} />
            {showLabel && label}
        </span>
    );
}
