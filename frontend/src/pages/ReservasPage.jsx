import { useState, useEffect } from 'react';
import api from '../services/api';
import Modal from '../components/UI/Modal';
import Badge from '../components/UI/Badge';
import { useAuth } from '../context/AuthContext';

const emptyForm = { data_evento: '', horario_inicio: '', horario_fim: '', descricao: '', num_convidados: 0 };

export default function ReservasPage() {
  const [reservas, setReservas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const { usuario, isAdmin } = useAuth();

  const load = () => {
    setLoading(true);
    api.get('/reservas').then(r => setReservas(r.data)).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setForm(emptyForm); setError(''); setModal(true); };

  const handleSave = async () => {
    setError(''); setSaving(true);
    try {
      await api.post('/reservas', form);
      setModal(false); load();
    } catch (err) { setError(err.response?.data?.error || 'Erro ao salvar'); }
    finally { setSaving(false); }
  };

  const handleStatus = async (id, status) => {
    if (!confirm(`Alterar status para "${status}"?`)) return;
    try { await api.patch(`/reservas/${id}/status`, { status }); load(); }
    catch (err) { alert(err.response?.data?.error || 'Erro'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Cancelar esta reserva?')) return;
    try { await api.delete(`/reservas/${id}`); load(); }
    catch (err) { alert(err.response?.data?.error || 'Erro'); }
  };

  return (
    <div className="page-body">
      <div className="page-header">
        <div>
          <h2 className="page-title">📅 Reservas do Salão</h2>
          <p className="page-subtitle">Agendamento do salão de festas</p>
        </div>
        <button className="btn btn-primary" onClick={openNew}>+ Nova Reserva</button>
      </div>

      {loading ? <div className="loading-overlay"><div className="spinner" style={{ width: 36, height: 36 }} /></div> :
        reservas.length === 0 ? <div className="empty-state"><div className="empty-state-icon">📅</div><h3>Nenhuma reserva cadastrada</h3></div> :
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>Data</th><th>Horário</th><th>Condômino</th><th>Unidade</th><th>Convidados</th><th>Status</th><th>Ações</th></tr>
            </thead>
            <tbody>
              {reservas.map(r => (
                <tr key={r.id}>
                  <td style={{ fontWeight: 500 }}>{new Date(r.data_evento + 'T00:00:00').toLocaleDateString('pt-BR')}</td>
                  <td>{r.horario_inicio} — {r.horario_fim}</td>
                  <td>{r.usuario_nome}</td>
                  <td>{r.unidade_numero ? `Apto ${r.unidade_numero}` : '—'}</td>
                  <td style={{ textAlign: 'center' }}>{r.num_convidados}</td>
                  <td><Badge value={r.status} /></td>
                  <td>
                    <div className="table-actions">
                      {isAdmin() && r.status === 'PENDENTE' && <>
                        <button className="btn btn-success btn-sm" onClick={() => handleStatus(r.id, 'APROVADA')}>✅</button>
                        <button className="btn btn-ghost btn-sm" onClick={() => handleStatus(r.id, 'CANCELADA')}>❌</button>
                      </>}
                      {(r.usuario_id === usuario?.id || isAdmin()) && r.status !== 'CANCELADA' &&
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(r.id)}>🗑️</button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      }

      <Modal isOpen={modal} onClose={() => setModal(false)} title="Nova Reserva do Salão"
        footer={<><button className="btn btn-ghost" onClick={() => setModal(false)}>Cancelar</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Salvando...' : 'Reservar'}</button></>}>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="form-group">
          <label className="form-label">Data do Evento *</label>
          <input className="form-control" type="date" value={form.data_evento} onChange={e => setForm({ ...form, data_evento: e.target.value })} />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Horário Início *</label>
            <input className="form-control" type="time" value={form.horario_inicio} onChange={e => setForm({ ...form, horario_inicio: e.target.value })} />
          </div>
          <div className="form-group">
            <label className="form-label">Horário Fim *</label>
            <input className="form-control" type="time" value={form.horario_fim} onChange={e => setForm({ ...form, horario_fim: e.target.value })} />
          </div>
        </div>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Nº de Convidados</label>
            <input className="form-control" type="number" min="0" value={form.num_convidados} onChange={e => setForm({ ...form, num_convidados: parseInt(e.target.value) })} />
          </div>
        </div>
        <div className="form-group">
          <label className="form-label">Descrição / Motivo</label>
          <input className="form-control" value={form.descricao} onChange={e => setForm({ ...form, descricao: e.target.value })} placeholder="Ex: Festa de aniversário, Reunião..." />
        </div>
      </Modal>
    </div>
  );
}
