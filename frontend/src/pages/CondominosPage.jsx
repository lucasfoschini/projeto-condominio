import { useState, useEffect } from 'react';
import api from '../services/api';
import Modal from '../components/UI/Modal';
import Badge from '../components/UI/Badge';
import { useAuth } from '../context/AuthContext';

const PAPEL_OPTIONS = ['CONDOMINO', 'SINDICO', 'SUBSINDICO', 'ADMIN'];

const emptyForm = { nome: '', email: '', senha: '', papel: 'CONDOMINO', unidade_id: '', num_veiculos: 1, garagem_id: '' };

export default function CondominosPage() {
  const [condominos, setCondominos] = useState([]);
  const [unidades, setUnidades] = useState([]);
  const [garagens, setGaragens] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const { isAdmin } = useAuth();

  const load = async () => {
    setLoading(true);
    const [c, u, g] = await Promise.all([api.get('/condominos'), api.get('/unidades'), api.get('/garagens')]);
    setCondominos(c.data);
    setUnidades(u.data);
    setGaragens(g.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(emptyForm); setError(''); setModal(true); };
  const openEdit = (c) => {
    setEditing(c);
    setForm({ 
      nome: c.nome, email: c.email, senha: '', papel: c.papel, 
      unidade_id: c.unidade_id || '', num_veiculos: c.num_veiculos, 
      garagem_id: c.garagem_id || '' 
    });
    setError('');
    setModal(true);
  };

  const handleSave = async () => {
    setError('');
    setSaving(true);
    try {
      const payload = { ...form, unidade_id: form.unidade_id || null };
      if (!payload.senha) delete payload.senha;
      if (editing) await api.put(`/condominos/${editing.id}`, payload);
      else await api.post('/condominos', payload);
      setModal(false);
      load();
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao salvar');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Remover condômino?')) return;
    try { await api.delete(`/condominos/${id}`); load(); }
    catch (err) { alert(err.response?.data?.error || 'Erro ao remover'); }
  };

  const filtered = condominos.filter(c =>
    c.nome.toLowerCase().includes(search.toLowerCase()) ||
    c.email.toLowerCase().includes(search.toLowerCase())
  );

  const papelLabel = { ADMIN: 'Admin', SINDICO: 'Síndico', SUBSINDICO: 'Subsíndico', CONDOMINO: 'Condômino' };

  const garagensPreDeterminadas = garagens.filter(g => 
    g.tipo === 'PRE_DETERMINADA' && (!g.usuario_id || g.usuario_id === editing?.id)
  );

  return (
    <div className="page-body">
      <div className="page-header">
        <div>
          <h2 className="page-title">👥 Condôminos</h2>
          <p className="page-subtitle">Gerencie os moradores do condomínio</p>
        </div>
        {isAdmin() && <button className="btn btn-primary" onClick={openNew}>+ Novo Condômino</button>}
      </div>

      <div className="toolbar">
        <input className="search-input" placeholder="🔍 Buscar por nome ou e-mail..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {loading ? (
        <div className="loading-overlay"><div className="spinner" style={{ width: 36, height: 36 }} /></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state"><div className="empty-state-icon">👥</div><h3>Nenhum condômino encontrado</h3></div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Nome</th><th>E-mail</th><th>Papel</th><th>Unidade</th><th>Veículos</th><th>Garagem</th>
                {isAdmin() && <th>Ações</th>}
              </tr>
            </thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 500 }}>{c.nome}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{c.email}</td>
                  <td><Badge value={c.papel} /></td>
                  <td>{c.unidade_numero ? `Apto ${c.unidade_numero}` : <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                  <td style={{ textAlign: 'center' }}>{c.num_veiculos}</td>
                  <td>{c.garagens_numeros ? <span><Badge value={c.garagem_tipo || c.garagens_tipos?.split(',')[0]} /> Vagas {c.garagens_numeros}</span> : <span style={{ color: 'var(--text-muted)' }}>Sem vaga</span>}</td>
                  {isAdmin() && (
                    <td>
                      <div className="table-actions">
                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(c)}>✏️ Editar</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(c.id)}>🗑️</button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? 'Editar Condômino' : 'Novo Condômino'}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancelar</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
          </>
        }
      >
        {error && <div className="alert alert-error">{error}</div>}
        <div className="form-group">
          <label className="form-label">Nome *</label>
          <input className="form-control" value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} placeholder="Nome completo" />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">E-mail *</label>
            <input className="form-control" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="email@exemplo.com" />
          </div>
          <div className="form-group">
            <label className="form-label">{editing ? 'Nova Senha (opcional)' : 'Senha *'}</label>
            <input className="form-control" type="password" value={form.senha} onChange={e => setForm({ ...form, senha: e.target.value })} placeholder="••••••••" />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Papel</label>
            <select className="form-control" value={form.papel} onChange={e => setForm({ ...form, papel: e.target.value })}>
              {PAPEL_OPTIONS.map(p => <option key={p} value={p}>{papelLabel[p]}</option>)}
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Nº de Veículos</label>
            <input className="form-control" type="number" min="0" max="10" value={form.num_veiculos} onChange={e => setForm({ ...form, num_veiculos: parseInt(e.target.value) })} />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Unidade</label>
          <select className="form-control" value={form.unidade_id} onChange={e => setForm({ ...form, unidade_id: e.target.value })}>
            <option value="">Sem unidade</option>
            {unidades.map(u => <option key={u.id} value={u.id}>Apto {u.numero}{u.andar ? ` — ${u.andar}º andar` : ''}</option>)}
          </select>
        </div>

        {form.papel === 'CONDOMINO' && form.num_veiculos === 1 && (
          <div className="form-group">
            <label className="form-label">Vaga Pré-determinada</label>
            <select className="form-control" value={form.garagem_id} onChange={e => setForm({ ...form, garagem_id: e.target.value })}>
              <option value="">Selecione uma vaga...</option>
              {garagensPreDeterminadas.map(g => (
                <option key={g.id} value={g.id}>Vaga {g.numero}</option>
              ))}
            </select>
          </div>
        )}

        {form.papel === 'CONDOMINO' && form.num_veiculos >= 2 && (
          <div className="alert alert-info" style={{ marginTop: 16 }}>
            ℹ️ <strong>Aviso:</strong> Condôminos com 2 ou mais veículos não podem escolher vaga pré-determinada. As vagas serão distribuídas através de Sorteio.
          </div>
        )}
      </Modal>
    </div>
  );
}
