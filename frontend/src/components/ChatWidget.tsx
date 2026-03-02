import { useState, useRef, useEffect } from 'react';
import { MessageCircle, X, Send, Bot, User } from 'lucide-react';
import api from '../api/axios';

interface Props {
    assetId?: string;
}

interface Msg {
    role: 'user' | 'ai';
    text: string;
}

export default function ChatWidget({ assetId }: Props) {
    const [open, setOpen] = useState(false);
    const [msgs, setMsgs] = useState<Msg[]>([]);
    const [input, setInput] = useState('');
    const [loading, setLoading] = useState(false);
    const bottom = useRef<HTMLDivElement>(null);

    useEffect(() => { bottom.current?.scrollIntoView({ behavior: 'smooth' }); }, [msgs]);

    const send = async () => {
        const q = input.trim();
        if (!q || loading) return;
        setInput('');
        setMsgs(p => [...p, { role: 'user', text: q }]);
        setLoading(true);
        try {
            const { data } = await api.post('/chat', { message: q, asset_id: assetId });
            setMsgs(p => [...p, { role: 'ai', text: data.response }]);
        } catch {
            setMsgs(p => [...p, { role: 'ai', text: 'Connection error. Is the backend running?' }]);
        }
        setLoading(false);
    };

    return (
        <>
            {/* Toggle */}
            <button
                onClick={() => setOpen(v => !v)}
                style={{
                    position: 'fixed', bottom: 20, right: 20, zIndex: 100,
                    width: 44, height: 44, borderRadius: 12,
                    background: 'var(--accent)', color: '#fff',
                    border: 'none', cursor: 'pointer',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    boxShadow: '0 4px 20px rgba(124, 58, 237, 0.3)',
                }}
            >
                {open ? <X size={18} /> : <MessageCircle size={18} />}
            </button>

            {/* Panel */}
            {open && (
                <div
                    className="anim-up"
                    style={{
                        position: 'fixed', bottom: 72, right: 20, zIndex: 100,
                        width: 360, height: 460,
                        background: 'var(--bg-surface)', border: '1px solid var(--border)',
                        borderRadius: 'var(--radius)',
                        display: 'flex', flexDirection: 'column',
                        boxShadow: 'var(--shadow-lg)',
                    }}
                >
                    {/* Header */}
                    <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-subtle)', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <Bot size={16} color="var(--accent)" />
                        <div style={{ flex: 1 }}>
                            <div style={{ fontSize: '0.78rem', fontWeight: 600 }}>AI Assistant</div>
                            <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>Powered by Ollama</div>
                        </div>
                    </div>

                    {/* Messages */}
                    <div style={{ flex: 1, overflowY: 'auto', padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {msgs.length === 0 && (
                            <div style={{ textAlign: 'center', padding: '40px 16px', color: 'var(--text-muted)' }}>
                                <Bot size={24} style={{ opacity: 0.2, marginBottom: 8 }} />
                                <p style={{ fontSize: '0.72rem' }}>Ask about risk analysis, asset health, or recommendations</p>
                            </div>
                        )}
                        {msgs.map((m, i) => (
                            <div key={i} style={{ display: 'flex', gap: 8, alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '85%' }}>
                                {m.role === 'ai' && <Bot size={14} color="var(--accent)" style={{ marginTop: 4, flexShrink: 0 }} />}
                                <div style={{
                                    padding: '8px 12px',
                                    borderRadius: m.role === 'user' ? '10px 10px 2px 10px' : '10px 10px 10px 2px',
                                    background: m.role === 'user' ? 'var(--accent)' : 'var(--bg-card)',
                                    color: m.role === 'user' ? '#fff' : 'var(--text-primary)',
                                    fontSize: '0.75rem', lineHeight: 1.5,
                                    border: m.role === 'ai' ? '1px solid var(--border-subtle)' : 'none',
                                }}>
                                    {m.text}
                                </div>
                                {m.role === 'user' && <User size={14} color="var(--text-muted)" style={{ marginTop: 4, flexShrink: 0 }} />}
                            </div>
                        ))}
                        {loading && (
                            <div style={{ display: 'flex', gap: 8, alignSelf: 'flex-start' }}>
                                <Bot size={14} color="var(--accent)" style={{ marginTop: 4 }} />
                                <div style={{ padding: '8px 12px', background: 'var(--bg-card)', borderRadius: '10px 10px 10px 2px', border: '1px solid var(--border-subtle)' }}>
                                    <span className="anim-pulse" style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Thinking…</span>
                                </div>
                            </div>
                        )}
                        <div ref={bottom} />
                    </div>

                    {/* Input */}
                    <div style={{ padding: '10px 12px', borderTop: '1px solid var(--border-subtle)', display: 'flex', gap: 8 }}>
                        <input
                            value={input}
                            onChange={e => setInput(e.target.value)}
                            onKeyDown={e => e.key === 'Enter' && send()}
                            placeholder="Ask a question…"
                            style={{
                                flex: 1, background: 'var(--bg-card)', border: '1px solid var(--border-subtle)',
                                borderRadius: 'var(--radius-sm)', padding: '8px 12px',
                                color: 'var(--text-primary)', fontSize: '0.75rem', outline: 'none',
                            }}
                        />
                        <button className="btn btn-primary btn-sm" onClick={send} disabled={loading || !input.trim()}>
                            <Send size={13} />
                        </button>
                    </div>
                </div>
            )}
        </>
    );
}
