import { useState, useEffect } from 'react';
import api from '../services/api';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/condominos/dashboard')
      .then(r => setStats(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading-overlay"><div className="spinner" style={{ width: 40, height: 40 }} /></div>;

  const condominoCt = stats?.roles?.find(r => r.papel === 'CONDOMINO')?.total || 0;
  const sindicoCt = stats?.roles?.find(r => r.papel === 'SINDICO')?.total || 0;

  const cards = [
    { icon: '👥', label: 'Condôminos', value: condominoCt, color: '#7c3aed', bg: 'rgba(124,58,237,0.1)' },
    { icon: '🏢', label: 'Unidades', value: stats?.unidades || 0, color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
    { icon: '🚗', label: 'Garagens', value: stats?.garagens || 0, color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
    { icon: '🅿️', label: 'Vagas Livres', value: stats?.garagensDisponiveis || 0, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)' },
    { icon: '💬', label: 'Mensagens', value: stats?.mensagens || 0, color: '#ec4899', bg: 'rgba(236,72,153,0.1)' },
    { icon: '🏆', label: 'Síndico(s)', value: sindicoCt, color: '#f97316', bg: 'rgba(249,115,22,0.1)' },
  ];

  return (
    <div className="page-body">
      <div className="page-header">
        <div>
          <h2 className="page-title">Dashboard</h2>
          <p className="page-subtitle">Visão geral do condomínio</p>
        </div>
      </div>

      <div className="stats-grid">
        {cards.map(card => (
          <div key={card.label} className="stat-card">
            <div className="stat-icon" style={{ background: card.bg }}>
              <span style={{ fontSize: 22 }}>{card.icon}</span>
            </div>
            <div className="stat-info">
              <div className="stat-value" style={{ color: card.color }}>{card.value}</div>
              <div className="stat-label">{card.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div className="card">
          <div className="card-header"><h3 className="card-title">ℹ️ Sobre o Sistema</h3></div>
          <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              ['👥', 'Condôminos', 'Cadastre e gerencie moradores'],
              ['🚗', 'Garagens', 'Atribuição e sorteio de vagas'],
              ['💬', 'Chat', 'Comunicação em tempo real'],
              ['📅', 'Reservas', 'Salão de festas e utensílios'],
              ['📄', 'Documentos', 'Gere e imprima documentos'],
            ].map(([icon, title, desc]) => (
              <li key={title} style={{ display: 'flex', gap: 12, padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ fontSize: 20 }}>{icon}</span>
                <div>
                  <div style={{ fontWeight: 600, fontSize: 13 }}>{title}</div>
                  <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>{desc}</div>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="card">
          <div className="card-header"><h3 className="card-title">📊 Distribuição de Papéis</h3></div>
          {stats?.roles?.map(r => {
            const labels = { ADMIN: 'Admin', SINDICO: 'Síndico', SUBSINDICO: 'Subsíndico', CONDOMINO: 'Condômino' };
            const total = stats.roles.reduce((acc, x) => acc + x.total, 0);
            const pct = total ? Math.round((r.total / total) * 100) : 0;
            return (
              <div key={r.papel} style={{ marginBottom: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                  <span>{labels[r.papel] || r.papel}</span>
                  <span style={{ color: 'var(--text-muted)' }}>{r.total} ({pct}%)</span>
                </div>
                <div style={{ background: 'var(--bg-tertiary)', borderRadius: 99, height: 6 }}>
                  <div style={{ width: `${pct}%`, background: 'var(--accent)', height: '100%', borderRadius: 99, transition: '0.5s ease' }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
