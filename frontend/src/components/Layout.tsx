import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import { useState } from 'react';

export default function Layout() {
    const [collapsed, setCollapsed] = useState(false);
    const ml = collapsed ? 'var(--sidebar-collapsed)' : 'var(--sidebar-w)';

    return (
        <div style={{ display: 'flex', minHeight: '100vh' }}>
            <Sidebar collapsed={collapsed} onToggle={() => setCollapsed(v => !v)} />
            <main
                style={{
                    flex: 1,
                    marginLeft: ml,
                    transition: 'margin-left 0.25s ease',
                    minWidth: 0,
                }}
            >
                <Outlet />
            </main>
        </div>
    );
}
