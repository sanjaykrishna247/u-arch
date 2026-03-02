import React from 'react';
import Topbar from '../components/Topbar';
import { Info, Shield, Brain, Globe, FileText, CalendarDays } from 'lucide-react';

export default function AboutProject() {
    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Topbar title="About UArch" subtitle="Project Idea & System Overview" />

            <div style={{ flex: 1, padding: 32, maxWidth: 900, margin: '0 auto', width: '100%' }}>
                <div className="card anim-up" style={{ padding: 40, background: 'linear-gradient(135deg, var(--bg-surface) 0%, rgba(124, 58, 237, 0.03) 100%)', border: '1px solid var(--border)', position: 'relative', overflow: 'hidden' }}>
                    <div style={{ position: 'absolute', top: -50, right: -50, width: 200, height: 200, background: 'var(--accent)', filter: 'blur(100px)', opacity: 0.15, borderRadius: '50%' }} />
                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 14px', background: 'rgba(124, 58, 237, 0.1)', color: 'var(--accent)', borderRadius: 20, fontSize: '0.75rem', fontWeight: 600, marginBottom: 20 }}>
                            <Info size={14} /> Mission Statement
                        </div>

                        <h1 style={{ fontSize: '2.5rem', fontWeight: 800, color: 'var(--text-primary)', marginBottom: 24, lineHeight: 1.1, letterSpacing: '-0.02em' }}>
                            Predicting failures before they happen.<br />
                            <span style={{ color: 'var(--accent)' }}>Protecting cities, saving lives.</span>
                        </h1>

                        <p style={{ fontSize: '1.05rem', color: 'var(--text-secondary)', lineHeight: 1.7, marginBottom: 30, maxWidth: 700 }}>
                            India's urban infrastructure is aging rapidly. With thousands of bridges older than 50 years and billions lost annually to infrastructure failure, the reactive maintenance model is no longer sufficient. UArch transforms urban infrastructure management from reactive to predictive.
                        </p>

                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginTop: 40 }}>
                            <div style={{ padding: 24, background: 'var(--bg-card)', borderRadius: 'var(--radius)', border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-sm)' }}>
                                <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(239, 68, 68, 0.1)', color: 'var(--red)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                                    <Shield size={20} />
                                </div>
                                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 10 }}>The Problem</h3>
                                <ul style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6, paddingLeft: 18, margin: 0 }}>
                                    <li>Fragmented data across municipality departments</li>
                                    <li>Zero real-time monitoring for early warnings</li>
                                    <li>Fixes only happen AFTER catastrophic failure</li>
                                </ul>
                            </div>

                            <div style={{ padding: 24, background: 'var(--bg-card)', borderRadius: 'var(--radius)', border: '1px solid var(--border-subtle)', boxShadow: 'var(--shadow-sm)' }}>
                                <div style={{ width: 40, height: 40, borderRadius: 10, background: 'rgba(34, 197, 94, 0.1)', color: 'var(--green)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
                                    <Brain size={20} />
                                </div>
                                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 10 }}>Our Solution</h3>
                                <ul style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: 1.6, paddingLeft: 18, margin: 0 }}>
                                    <li>AI-driven real-time health grading (0-100)</li>
                                    <li>Predictive timelines for structural failure</li>
                                    <li>Smart automated government budget allocation</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
