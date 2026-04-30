import { useState, useEffect, useRef } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function getInitials(nome = '') {
  return nome.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
}

function formatTime(dt) {
  return new Date(dt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

const COLORS = ['#7c3aed','#3b82f6','#10b981','#f59e0b','#ec4899','#f97316'];
const userColor = (id) => COLORS[id % COLORS.length];

export default function ChatPage() {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [connected, setConnected] = useState(false);
  const wsRef = useRef(null);
  const bottomRef = useRef(null);
  const { usuario, getToken } = useAuth();

  useEffect(() => {
    // Carrega histórico
    api.get('/chat/historico').then(r => setMessages(r.data));

    // Conecta WebSocket
    const token = getToken();
    const wsUrl = `ws://${window.location.hostname}:3001/ws/chat?token=${token}`;
    const ws = new WebSocket(wsUrl);
    wsRef.current = ws;

    ws.onopen = () => setConnected(true);
    ws.onclose = () => setConnected(false);
    ws.onmessage = (e) => {
      const { type, data } = JSON.parse(e.data);
      if (type === 'message') setMessages(prev => [...prev, data]);
    };

    return () => ws.close();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = () => {
    if (!text.trim() || !wsRef.current || wsRef.current.readyState !== WebSocket.OPEN) return;
    wsRef.current.send(JSON.stringify({ mensagem: text.trim() }));
    setText('');
  };

  const handleKey = (e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); } };

  const papelLabel = { ADMIN: 'Admin', SINDICO: 'Síndico', SUBSINDICO: 'Subsíndico', CONDOMINO: 'Condômino' };

  return (
    <div className="page-body" style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 60px)', paddingBottom: 0 }}>
      <div className="page-header" style={{ paddingBottom: 16, flexShrink: 0 }}>
        <div>
          <h2 className="page-title">💬 Chat Geral</h2>
          <p className="page-subtitle">Comunicação entre condôminos</p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 8, height: 8, borderRadius: '50%', background: connected ? '#10b981' : '#ef4444', boxShadow: connected ? '0 0 6px #10b981' : 'none' }} />
          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>{connected ? 'Conectado' : 'Desconectado'}</span>
        </div>
      </div>

      <div className="chat-container" style={{ flex: 1 }}>
        <div className="chat-messages">
          {messages.length === 0 && (
            <div className="empty-state" style={{ flex: 1 }}>
              <div className="empty-state-icon">💬</div>
              <h3>Nenhuma mensagem ainda</h3>
              <p style={{ fontSize: 13 }}>Seja o primeiro a enviar uma mensagem!</p>
            </div>
          )}
          {messages.map((msg, i) => {
            const isOwn = msg.usuario_id === usuario?.id;
            const showHeader = i === 0 || messages[i - 1]?.usuario_id !== msg.usuario_id;
            return (
              <div key={msg.id || i} className={`chat-message ${isOwn ? 'own' : ''}`}>
                {!isOwn && (
                  <div className="chat-avatar" style={{ background: `linear-gradient(135deg, ${userColor(msg.usuario_id)}, ${userColor(msg.usuario_id)}aa)` }}>
                    {getInitials(msg.usuario_nome)}
                  </div>
                )}
                <div style={{ maxWidth: '100%' }}>
                  {showHeader && !isOwn && (
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 3, paddingLeft: 4 }}>
                      <strong style={{ color: userColor(msg.usuario_id) }}>{msg.usuario_nome}</strong>
                      {msg.unidade_numero && <span> • Apto {msg.unidade_numero}</span>}
                      <span> • {papelLabel[msg.usuario_papel] || msg.usuario_papel}</span>
                    </div>
                  )}
                  <div className="chat-bubble">
                    <div className="chat-text">{msg.mensagem}</div>
                    <div className="chat-time">{formatTime(msg.created_at)}</div>
                  </div>
                </div>
                {isOwn && (
                  <div className="chat-avatar" style={{ background: `linear-gradient(135deg, var(--accent), var(--accent-dark))` }}>
                    {getInitials(usuario?.nome)}
                  </div>
                )}
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        <div className="chat-input-area">
          <input
            className="chat-input"
            placeholder={connected ? 'Digite uma mensagem...' : 'Conectando...'}
            value={text}
            onChange={e => setText(e.target.value)}
            onKeyDown={handleKey}
            disabled={!connected}
          />
          <button className="btn btn-primary" onClick={sendMessage} disabled={!connected || !text.trim()}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
