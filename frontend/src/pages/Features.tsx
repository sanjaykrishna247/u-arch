import React from 'react';
import Topbar from '../components/Topbar';
import { Brain, Map, IndianRupee, FileText, CalendarDays, Activity, MessageSquare } from 'lucide-react';

const FEATURES = [
    {
        icon: Brain,
        color: 'var(--accent)',
        title: 'Predictive Failure Engine',
        desc: 'Uses linear regression on historical health scores to project when an asset will reach critical thresholds, providing early warning dates.'
    },
    {
        icon: Map,
        color: 'var(--blue)',
        title: 'Geo-spatial Risk Zones',
        desc: 'Maps every asset with an impact blast radius. Automatically detects dangerous spatial clusters of critical infrastructure.'
    },
    {
        icon: IndianRupee,
        color: 'var(--green)',
        title: 'Budget Intelligence',
        desc: 'Optimizes limited government funds automatically. Ranks repairs by risk severity and generates AI phase-wise execution plans.'
    },
    {
        icon: MessageSquare,
        color: 'var(--orange)',
        title: 'Offline AI Chatbot',
        desc: 'Powered by Ollama to run locally without cloud dependency. Engineers can ask questions in plain English with smart data fallbacks.'
    },
    {
        icon: FileText,
        color: 'var(--purple)',
        title: 'Automated PDF Reports',
        desc: 'Generates standardized engineering inspection reports instantly with a zero-dependency browser-native print export system.'
    },
    {
        icon: CalendarDays,
        color: 'var(--red)',
        title: 'Maintenance Scheduler',
        desc: 'Visual calendar month grid mapping out all generated work orders, tracking overdue and upcoming mandatory inspections.'
    }
];

export default function Features() {
    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Topbar title="System Features" subtitle="Core Capabilities of UArch" />

            <div style={{ flex: 1, padding: 32, maxWidth: 1000, margin: '0 auto', width: '100%' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 32, textAlign: 'center' }}>
                    <h2 style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>Advanced Core Features</h2>
                    <p style={{ fontSize: '0.95rem', color: 'var(--text-secondary)', maxWidth: 600, margin: '0 auto' }}>
                        UArch is packed with intelligent tools designed specifically for municipal engineers and city planners.
                    </p>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
                    {FEATURES.map((feat, i) => (
                        <div key={i} className="card anim-up" style={{ padding: 24, borderTop: `3px solid ${feat.color}`, animationDelay: `${i * 0.05}s` }}>
                            <div style={{ width: 44, height: 44, borderRadius: 12, background: `${feat.color}15`, color: feat.color, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                                <feat.icon size={22} />
                            </div>
                            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 10, color: 'var(--text-primary)' }}>{feat.title}</h3>
                            <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', lineHeight: 1.6 }}>{feat.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
