import { useState, useEffect } from 'react';
import api from '../services/api';
import Modal from '../components/UI/Modal';
import Badge from '../components/UI/Badge';
import { useAuth } from '../context/AuthContext';

const ESTADO_OPTIONS = ['DISPONIVEL', 'EMPRESTADO', 'MANUTENCAO'];
const emptyForm = { nome: '', quantidade: 1, estado: 'DISPONIVEL', observacao: '' };

export default function UtensiliosPage() {
  const [utensilios, setUtensilios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterEstado, setFilterEstado] = useState('');
  const [modal, setModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const { isAdmin } = useAuth();

  const load = () => {
    setLoading(true);
    api.get('/utensilios').then(r => setUtensilios(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(emptyForm); setError(''); setModal(true); };
  const openEdit = (u) => { setEditing(u); setForm({ nome: u.nome, quantidade: u.quantidade, estado: u.estado, observacao: u.observacao || '' }); setError(''); setModal(true); };

  const handleSave = async () => {
    setError(''); setSaving(true);
    try {
      if (editing) await api.put(`/utensilios/${editing.id}`, form);
      else await api.post('/utensilios', form);
      setModal(false); load();
    } catch (err) { setError(err.response?.data?.error || 'Erro'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Remover utensílio?')) return;
    try { await api.delete(`/utensilios/${id}`); load(); }
    catch (err) { alert(err.response?.data?.error || 'Erro'); }
  };

  const filtered = utensilios.filter(u => {
    const matchSearch = u.nome.toLowerCase().includes(search.toLowerCase());
    const matchEstado = filterEstado ? u.estado === filterEstado : true;
    return matchSearch && matchEstado;
  });

  const estadoLabel = { DISPONIVEL: 'Disponível', EMPRESTADO: 'Emprestado', MANUTENCAO: 'Manutenção' };

  return (
    <div className="page-body">
      <div className="page-header">
        <div>
          <h2 className="page-title">🍽️ Utensílios</h2>
          <p className="page-subtitle">Cozinha do salão de festas</p>
        </div>
        {isAdmin() && <button className="btn btn-primary" onClick={openNew}>+ Novo Utensílio</button>}
      </div>

      <div className="toolbar">
        <input className="search-input" placeholder="🔍 Buscar utensílio..." value={search} onChange={e => setSearch(e.target.value)} />
        <select className="form-control" style={{ width: 'auto' }} value={filterEstado} onChange={e => setFilterEstado(e.target.value)}>
          <option value="">Todos os estados</option>
          {ESTADO_OPTIONS.map(e => <option key={e} value={e}>{estadoLabel[e]}</option>)}
        </select>
        <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>{filtered.length} item(s)</span>
      </div>

      {loading ? <div className="loading-overlay"><div className="spinner" style={{ width: 36, height: 36 }} /></div> :
        filtered.length === 0 ? <div className="empty-state"><div className="empty-state-icon">🍽️</div><h3>Nenhum utensílio encontrado</h3></div> :
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>Nome</th><th>Quantidade</th><th>Estado</th><th>Observação</th>{isAdmin() && <th>Ações</th>}</tr>
            </thead>
            <tbody>
              {filtered.map(u => (
                <tr key={u.id}>
                  <td style={{ fontWeight: 500 }}>{u.nome}</td>
                  <td style={{ textAlign: 'center', fontWeight: 600 }}>{u.quantidade}</td>
                  <td><Badge value={u.estado} /></td>
                  <td style={{ color: 'var(--text-muted)' }}>{u.observacao || '—'}</td>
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
      }

      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? 'Editar Utensílio' : 'Novo Utensílio'}
        footer={<><button className="btn btn-ghost" onClick={() => setModal(false)}>Cancelar</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</button></>}>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="form-group">
          <label className="form-label">Nome *</label>
          <input className="form-control" value={form.nome} onChange={e => setForm({ ...form, nome: e.target.value })} placeholder="Ex: Panela grande, Talheres..." />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Quantidade</label>
            <input className="form-control" type="number" min="0" value={form.quantidade} onChange={e => setForm({ ...form, quantidade: parseInt(e.target.value) })} />
          </div>
          <div className="form-group">
            <label className="form-label">Estado</label>
            <select className="form-control" value={form.estado} onChange={e => setForm({ ...form, estado: e.target.value })}>
              {ESTADO_OPTIONS.map(e => <option key={e} value={e}>{estadoLabel[e]}</option>)}
            </select>
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Observação</label>
          <input className="form-control" value={form.observacao} onChange={e => setForm({ ...form, observacao: e.target.value })} placeholder="Observações adicionais..." />
        </div>
      </Modal>
    </div>
  );
}
