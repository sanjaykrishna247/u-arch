import { NavLink, useLocation } from 'react-router-dom';
import {
    LayoutDashboard,
    List,
    BarChart3,
    Map,
    Bell,
    ChevronLeft,
    ChevronRight,
    IndianRupee,
    FileText,
    CalendarDays,
    Info,
    Star,
} from 'lucide-react';


const MAIN_NAV = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/assets', label: 'Asset Registry', icon: List },
    { to: '/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/map', label: 'Risk Map', icon: Map },
    { to: '/budget', label: 'Budget Intelligence', icon: IndianRupee },
    { to: '/reports', label: 'Reports', icon: FileText },
    { to: '/scheduler', label: 'Scheduler', icon: CalendarDays },
];

const SECONDARY_NAV = [
    { to: '/about', label: 'About Project', icon: Info },
    { to: '/features', label: 'Features', icon: Star },
];

interface SidebarProps {
    collapsed: boolean;
    onToggle: () => void;
}

export default function Sidebar({ collapsed, onToggle }: SidebarProps) {
    const location = useLocation();
    const w = collapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-w)';

    const linkStyle = (active: boolean) => ({
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '8px 12px',
        borderRadius: 'var(--radius-sm)',
        color: active ? 'var(--text-primary)' : 'var(--text-muted)',
        background: active ? 'var(--bg-elevated)' : 'transparent',
        textDecoration: 'none' as const,
        fontSize: '0.78rem',
        fontWeight: active ? 600 : 400,
        transition: 'all 0.15s',
        justifyContent: collapsed ? 'center' as const : 'flex-start' as const,
    });

    const isActive = (to: string) =>
        to === '/' ? location.pathname === '/' : location.pathname.startsWith(to);

    return (
        <aside
            style={{
                width: w,
                minHeight: '100vh',
                background: 'var(--bg-surface)',
                borderRight: '1px solid var(--border-subtle)',
                display: 'flex',
                flexDirection: 'column',
                transition: 'width 0.25s ease',
                position: 'fixed',
                top: 0,
                left: 0,
                zIndex: 50,
                overflow: 'hidden',
            }}
        >
            {/* Brand */}
            <div
                style={{
                    height: 'var(--topbar-h)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: collapsed ? 'center' : 'flex-start',
                    padding: collapsed ? 0 : '0 14px',
                    gap: 10,
                    borderBottom: '1px solid var(--border-subtle)',
                    flexShrink: 0,
                    overflow: 'hidden',
                }}
            >
                <img
                    src={`${import.meta.env.BASE_URL}uarch-logo.png`}
                    alt="UArch"
                    style={{
                        width: 38, height: 38, borderRadius: 8,
                        objectFit: 'cover', flexShrink: 0,
                        mixBlendMode: 'multiply' as const,
                    }}
                />
                {!collapsed && (
                    <span style={{ fontSize: '1.05rem', fontWeight: 800, letterSpacing: '-0.03em', fontFamily: "'Inter', system-ui, sans-serif" }}>
                        <span style={{ color: '#a78bfa' }}>U</span>Arch
                    </span>
                )}
            </div>

            {/* Main nav */}
            <nav style={{ padding: '12px 8px', display: 'flex', flexDirection: 'column', gap: 1 }}>
                {!collapsed && (
                    <div style={{ padding: '0 12px 6px', fontSize: '0.6rem', fontWeight: 600, color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                        Main
                    </div>
                )}
                {MAIN_NAV.map((item) => (
                    <NavLink key={item.to} to={item.to} style={linkStyle(isActive(item.to))}>
                        <item.icon size={16} strokeWidth={isActive(item.to) ? 2.2 : 1.8} />
                        {!collapsed && item.label}
                    </NavLink>
                ))}
            </nav>

            <div style={{ height: 1, background: 'var(--border-subtle)', margin: '4px 16px' }} />

            {/* Secondary nav */}
            <nav style={{ padding: '8px 8px', display: 'flex', flexDirection: 'column', gap: 1, flex: 1 }}>
                {!collapsed && (
                    <div style={{ padding: '0 12px 6px', fontSize: '0.6rem', fontWeight: 600, color: 'var(--text-faint)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                        System
                    </div>
                )}
                {SECONDARY_NAV.map((item) => (
                    <NavLink key={item.to} to={item.to} style={linkStyle(isActive(item.to))}>
                        <item.icon size={16} strokeWidth={1.8} />
                        {!collapsed && (
                            <span style={{ flex: 1 }}>{item.label}</span>
                        )}
                    </NavLink>
                ))}
            </nav>

            {/* Collapse */}
            <button
                onClick={onToggle}
                style={{
                    margin: '0 8px 8px', padding: 6,
                    background: 'transparent',
                    border: '1px solid var(--border-subtle)',
                    borderRadius: 'var(--radius-sm)',
                    color: 'var(--text-muted)',
                    cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
            >
                {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
            </button>
        </aside>
    );
}
