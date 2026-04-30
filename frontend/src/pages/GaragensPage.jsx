import { useState, useEffect } from 'react';
import api from '../services/api';
import Modal from '../components/UI/Modal';
import Badge from '../components/UI/Badge';
import { useAuth } from '../context/AuthContext';

const TIPO_OPTIONS = ['SORTEIO', 'PRE_DETERMINADA', 'FIXA'];
const emptyForm = { numero: '', tipo: 'SORTEIO' };

export default function GaragensPage() {
  const [garagens, setGaragens] = useState([]);
  const [condominos, setCondominos] = useState([]);
  const [sorteios, setSorteios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('garagens');
  const [modal, setModal] = useState(false);
  const [atribuirModal, setAtribuirModal] = useState(false);
  const [selectedGaragem, setSelectedGaragem] = useState(null);
  const [sorteioModal, setSorteioModal] = useState(false);
  const [sorteioResult, setSorteioResult] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [atribuirUser, setAtribuirUser] = useState('');
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [doingSorteio, setDoingSorteio] = useState(false);
  const { isAdmin } = useAuth();

  const load = async () => {
    setLoading(true);
    const [g, c, s] = await Promise.all([
      api.get('/garagens'), api.get('/condominos'), api.get('/garagens/sorteios')
    ]);
    setGaragens(g.data); setCondominos(c.data); setSorteios(s.data);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm(emptyForm); setError(''); setModal(true); };
  const openEdit = (g) => { setEditing(g); setForm({ numero: g.numero, tipo: g.tipo }); setError(''); setModal(true); };
  const openAtribuir = (g) => { setSelectedGaragem(g); setAtribuirUser(''); setAtribuirModal(true); };

  const handleSave = async () => {
    setError(''); setSaving(true);
    try {
      if (editing) await api.put(`/garagens/${editing.id}`, form);
      else await api.post('/garagens', form);
      setModal(false); load();
    } catch (err) { setError(err.response?.data?.error || 'Erro'); }
    finally { setSaving(false); }
  };

  const handleAtribuir = async () => {
    if (!atribuirUser) return;
    try { await api.patch(`/garagens/${selectedGaragem.id}/atribuir`, { usuario_id: parseInt(atribuirUser) }); setAtribuirModal(false); load(); }
    catch (err) { alert(err.response?.data?.error || 'Erro'); }
  };

  const handleLiberar = async (id) => {
    if (!confirm('Liberar esta vaga?')) return;
    try { await api.patch(`/garagens/${id}/liberar`); load(); }
    catch (err) { alert(err.response?.data?.error || 'Erro'); }
  };

  const handleDelete = async (id) => {
    if (!confirm('Remover garagem?')) return;
    try { await api.delete(`/garagens/${id}`); load(); }
    catch (err) { alert(err.response?.data?.error || 'Erro'); }
  };

  const handleSorteio = async () => {
    setDoingSorteio(true);
    try {
      const { data } = await api.post('/condominos/sorteio');
      setSorteioResult(data); setSorteioModal(true); load();
    } catch (err) { alert(err.response?.data?.error || 'Erro ao realizar sorteio'); }
    finally { setDoingSorteio(false); }
  };

  const tipoLabel = { FIXA: 'Fixa', PRE_DETERMINADA: 'Pré-det.', SORTEIO: 'Sorteio' };

  return (
    <div className="page-body">
      <div className="page-header">
        <div>
          <h2 className="page-title">🚗 Garagens</h2>
          <p className="page-subtitle">Gestão de vagas e sorteio</p>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          {isAdmin() && <button className="btn btn-success" onClick={handleSorteio} disabled={doingSorteio}>
            {doingSorteio ? '⏳ Sorteando...' : '🎲 Realizar Sorteio'}
          </button>}
          {isAdmin() && <button className="btn btn-primary" onClick={openNew}>+ Nova Garagem</button>}
        </div>
      </div>

      <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
        {['garagens', 'historico'].map(t => (
          <button key={t} className={`btn ${tab === t ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setTab(t)}>
            {t === 'garagens' ? '🅿️ Vagas' : '📋 Histórico de Sorteios'}
          </button>
        ))}
      </div>

      {loading ? <div className="loading-overlay"><div className="spinner" style={{ width: 36, height: 36 }} /></div> : (
        <>
          {tab === 'garagens' && (
            garagens.length === 0 ? <div className="empty-state"><div className="empty-state-icon">🅿️</div><h3>Nenhuma garagem cadastrada</h3></div> :
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr><th>Vaga</th><th>Tipo</th><th>Condômino</th><th>Unidade</th>{isAdmin() && <th>Ações</th>}</tr>
                </thead>
                <tbody>
                  {garagens.map(g => (
                    <tr key={g.id}>
                      <td style={{ fontWeight: 700, fontSize: 16 }}>🅿️ {g.numero}</td>
                      <td><Badge value={g.tipo} /></td>
                      <td>{g.usuario_nome || <span style={{ color: 'var(--text-muted)' }}>Disponível</span>}</td>
                      <td>{g.unidade_numero ? `Apto ${g.unidade_numero}` : '—'}</td>
                      {isAdmin() && (
                        <td>
                          <div className="table-actions">
                            <button className="btn btn-ghost btn-sm" onClick={() => openEdit(g)}>✏️</button>
                            <button className="btn btn-ghost btn-sm" onClick={() => openAtribuir(g)}>👤 Atribuir</button>
                            {g.usuario_id && <button className="btn btn-ghost btn-sm" onClick={() => handleLiberar(g.id)}>🔓 Liberar</button>}
                            <button className="btn btn-danger btn-sm" onClick={() => handleDelete(g.id)}>🗑️</button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {tab === 'historico' && (
            sorteios.length === 0 ? <div className="empty-state"><div className="empty-state-icon">🎲</div><h3>Nenhum sorteio realizado</h3></div> :
            sorteios.map(s => (
              <div key={s.id} className="card" style={{ marginBottom: 16 }}>
                <div className="card-header">
                  <h3 className="card-title">🎲 Sorteio #{s.id}</h3>
                  <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>
                    {new Date(s.data).toLocaleString('pt-BR')} • Por: {s.realizado_por_nome}
                  </span>
                </div>
                <div className="sorteio-result">
                  {s.resultado_json?.atribuicoes?.map((a, i) => (
                    <div key={i} className="sorteio-item" style={{ '--i': i }}>
                      <div className="sorteio-garagem">Vagas {a.garagens?.join(', ')}</div>
                      <div className="sorteio-condomino">{a.condomino?.nome}</div>
                    </div>
                  ))}
                </div>
                {s.resultado_json?.sem_garagem?.length > 0 && (
                  <div style={{ marginTop: 12, padding: '10px 14px', background: 'var(--warning-bg)', borderRadius: 'var(--radius-sm)', color: 'var(--warning)', fontSize: 13 }}>
                    ⚠️ Sem vaga: {s.resultado_json.sem_garagem.map(u => u.nome).join(', ')}
                  </div>
                )}
              </div>
            ))
          )}
        </>
      )}

      {/* Modal Nova/Editar */}
      <Modal isOpen={modal} onClose={() => setModal(false)} title={editing ? 'Editar Garagem' : 'Nova Garagem'}
        footer={<><button className="btn btn-ghost" onClick={() => setModal(false)}>Cancelar</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={saving}>{saving ? 'Salvando...' : 'Salvar'}</button></>}>
        {error && <div className="alert alert-error">{error}</div>}
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Número da Vaga *</label>
            <input className="form-control" value={form.numero} onChange={e => setForm({ ...form, numero: e.target.value })} placeholder="Ex: 01, A-12" />
          </div>
          <div className="form-group">
            <label className="form-label">Tipo</label>
            <select className="form-control" value={form.tipo} onChange={e => setForm({ ...form, tipo: e.target.value })}>
              {TIPO_OPTIONS.map(t => <option key={t} value={t}>{tipoLabel[t]}</option>)}
            </select>
          </div>
        </div>
        <div className="alert alert-info">
          <strong>Tipos:</strong> <br/>• <b>Fixa</b>: Síndico/Subsíndico escolhem<br/>
          • <b>Pré-determinada</b>: Para condôminos com 1 veículo<br/>
          • <b>Sorteio</b>: Entra no sorteio automático
        </div>
      </Modal>

      {/* Modal Atribuir */}
      <Modal isOpen={atribuirModal} onClose={() => setAtribuirModal(false)} title={`Atribuir Vaga ${selectedGaragem?.numero}`}
        footer={<><button className="btn btn-ghost" onClick={() => setAtribuirModal(false)}>Cancelar</button>
          <button className="btn btn-primary" onClick={handleAtribuir}>Atribuir</button></>}>
        <div className="form-group">
          <label className="form-label">Selecionar Condômino</label>
          <select className="form-control" value={atribuirUser} onChange={e => setAtribuirUser(e.target.value)}>
            <option value="">Selecione...</option>
            {condominos.map(c => <option key={c.id} value={c.id}>{c.nome} — Apto {c.unidade_numero || '?'}</option>)}
          </select>
        </div>
      </Modal>

      {/* Modal Resultado Sorteio */}
      <Modal isOpen={sorteioModal} onClose={() => setSorteioModal(false)} title="🎲 Resultado do Sorteio" size="modal-lg">
        {sorteioResult && (
          <>
            <div style={{ textAlign: 'center', marginBottom: 20 }}>
              <div style={{ fontSize: 48, marginBottom: 8 }}>🎉</div>
              <h3 style={{ color: 'var(--accent-light)' }}>{sorteioResult.atribuicoes?.length} vagas atribuídas!</h3>
            </div>
            <div className="sorteio-result">
              {sorteioResult.atribuicoes?.map((a, i) => (
                <div key={i} className="sorteio-item" style={{ '--i': i }}>
                  <div className="sorteio-garagem">Vagas {a.garagens?.join(', ')}</div>
                  <div className="sorteio-condomino">{a.condomino?.nome}</div>
                </div>
              ))}
            </div>
            {sorteioResult.sem_garagem?.length > 0 && (
              <div className="alert alert-error" style={{ marginTop: 16 }}>
                ⚠️ Sem vaga disponível: {sorteioResult.sem_garagem.map(u => u.nome).join(', ')}
              </div>
            )}
            <div style={{ textAlign: 'center', marginTop: 20 }}>
              <button className="btn btn-ghost" onClick={() => setSorteioModal(false)}>Fechar</button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
