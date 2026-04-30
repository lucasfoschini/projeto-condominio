import { useState, useEffect } from 'react';
import api from '../services/api';
import Modal from '../components/UI/Modal';
import { useAuth } from '../context/AuthContext';

const emptyForm = { numero: '', andar: '', descricao: '' };

export default function UnidadesPage() {
  const [unidades, setUnidades] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const { isAdmin } = useAuth();

  const load = () => {
    setLoading(true);
    api.get('/unidades').then(r => setUnidades(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(emptyForm); setError(''); setModal(true); };
  const openEdit = (u) => { setEditing(u); setForm({ numero: u.numero, andar: u.andar || '', descricao: u.descricao || '' }); setError(''); setModal(true); };

  const handleSave = async () => {
    setError('');
    setSaving(true);
    try {
      const payload = { numero: form.numero, andar: form.andar ? parseInt(form.andar) : null, descricao: form.descricao || null };
      if (editing) await api.put(`/unidades/${editing.id}`, payload);
      else await api.post('/unidades', payload);
      setModal(false);
      load();
    } catch (err) {
      setError(err.response?.data?.error || 'Erro ao salvar');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Remover unidade?')) return;
    try { await api.delete(`/unidades/${id}`); load(); }
    catch (err) { alert(err.response?.data?.error || 'Erro ao remover'); }
  };

  const filtered = unidades.filter(u =>
    u.numero.toLowerCase().includes(search.toLowerCase()) ||
    (u.descricao || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="page-body">
      <div className="page-header">
        <div>
          <h2 className="page-title">🏢 Unidades</h2>
          <p className="page-subtitle">Apartamentos e unidades do condomínio</p>
        </div>
        {isAdmin() && <button className="btn btn-primary" onClick={openNew}>+ Nova Unidade</button>}
      </div>

      <div className="toolbar">
        <input className="search-input" placeholder="🔍 Buscar unidade..." value={search} onChange={e => setSearch(e.target.value)} />
        <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{filtered.length} unidade(s)</span>
      </div>

      {loading ? (
        <div className="loading-overlay"><div className="spinner" style={{ width: 36, height: 36 }} /></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state"><div className="empty-state-icon">🏢</div><h3>Nenhuma unidade cadastrada</h3></div>
      ) : (
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>Nº Unidade</th><th>Andar</th><th>Descrição</th><th>Moradores</th>{isAdmin() && <th>Ações</th>}</tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id}>
                  <td style={{ fontWeight: 600 }}>Apto {u.numero}</td>
                  <td>{u.andar ? `${u.andar}º andar` : '—'}</td>
                  <td style={{ color: 'var(--text-muted)' }}>{u.descricao || '—'}</td>
                  <td style={{ textAlign: 'center' }}>{u.num_moradores || 0}</td>
                  {isAdmin() && (
                    <td>
                      <div className="table-actions">
                        <button className="btn btn-ghost btn-sm" onClick={() => openEdit(u)}>✏️ Editar</button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u.id)}>🗑️</button>
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? 'Editar Unidade' : 'Nova Unidade'}
        footer={
          <>
            <button className="btn btn-ghost" onClick={() => setModal(false)}>Cancelar</button>
            <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</button>
          </>
        }
      >
        {error && <div className="alert alert-error">{error}</div>}
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Número / Identificador *</label>
            <input className="form-control" value={form.numero} onChange={e => setForm({ ...form, numero: e.target.value })} placeholder="Ex: 101, A-12, B204" />
          </div>
          <div className="form-group">
            <label className="form-label">Andar</label>
            <input className="form-control" type="number" value={form.andar} onChange={e => setForm({ ...form, andar: e.target.value })} placeholder="Ex: 3" />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Descrição</label>
          <input className="form-control" value={form.descricao} onChange={e => setForm({ ...form, descricao: e.target.value })} placeholder="Observações sobre a unidade" />
        </div>
      </Modal>
    </div>
  );
}
