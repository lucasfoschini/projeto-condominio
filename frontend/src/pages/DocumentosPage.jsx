import { useState, useEffect } from 'react';
import api from '../services/api';

export default function DocumentosPage() {
  const [reservas, setReservas] = useState([]);
  const [utensilios, setUtensilios] = useState([]);
  const [selectedReserva, setSelectedReserva] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get('/reservas'), api.get('/utensilios')])
      .then(([r, u]) => { setReservas(r.data); setUtensilios(u.data); })
      .finally(() => setLoading(false));
  }, []);

  const reserva = reservas.find(r => r.id === parseInt(selectedReserva));

  const printReserva = () => {
    if (!reserva) return;
    const win = window.open('', '_blank');
    win.document.write(`
      <!DOCTYPE html><html lang="pt-BR"><head>
        <meta charset="UTF-8">
        <title>Reserva do Salão #${reserva.id}</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 700px; margin: 40px auto; color: #333; }
          h1 { color: #4c1d95; border-bottom: 2px solid #4c1d95; padding-bottom: 10px; }
          .field { margin: 10px 0; } .label { font-weight: bold; }
          .footer { margin-top: 60px; display: flex; justify-content: space-between; }
          .sign { border-top: 1px solid #333; width: 200px; text-align: center; padding-top: 8px; font-size: 12px; }
          @media print { .no-print { display: none; } }
        </style>
      </head><body>
        <div class="no-print" style="background:#f3e8ff;padding:12px;border-radius:8px;margin-bottom:20px">
          <button onclick="window.print()" style="background:#7c3aed;color:#fff;border:none;padding:8px 16px;border-radius:6px;cursor:pointer;font-size:14px">🖨️ Imprimir</button>
        </div>
        <h1>🏛️ CondoGest — Reserva do Salão de Festas</h1>
        <div class="field"><span class="label">Reserva Nº:</span> #${reserva.id}</div>
        <div class="field"><span class="label">Condômino:</span> ${reserva.usuario_nome}</div>
        <div class="field"><span class="label">Unidade:</span> Apto ${reserva.unidade_numero || 'N/A'}</div>
        <div class="field"><span class="label">Data do Evento:</span> ${new Date(reserva.data_evento + 'T00:00:00').toLocaleDateString('pt-BR')}</div>
        <div class="field"><span class="label">Horário:</span> ${reserva.horario_inicio} às ${reserva.horario_fim}</div>
        <div class="field"><span class="label">Nº de Convidados:</span> ${reserva.num_convidados}</div>
        <div class="field"><span class="label">Descrição:</span> ${reserva.descricao || 'Não informado'}</div>
        <div class="field"><span class="label">Status:</span> ${reserva.status}</div>
        <div class="field"><span class="label">Data da Reserva:</span> ${new Date(reserva.created_at).toLocaleString('pt-BR')}</div>
        <div class="footer">
          <div class="sign">Síndico / Administração</div>
          <div class="sign">Condômino Responsável</div>
        </div>
      </body></html>
    `);
    win.document.close();
  };

  const printUtensilios = () => {
    const win = window.open('', '_blank');
    const estadoLabel = { DISPONIVEL: 'Disponível', EMPRESTADO: 'Emprestado', MANUTENCAO: 'Em Manutenção' };
    win.document.write(`
      <!DOCTYPE html><html lang="pt-BR"><head>
        <meta charset="UTF-8">
        <title>Relação de Utensílios</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 700px; margin: 40px auto; color: #333; }
          h1 { color: #4c1d95; border-bottom: 2px solid #4c1d95; padding-bottom: 10px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th { background: #f3e8ff; padding: 10px; text-align: left; border: 1px solid #ddd; }
          td { padding: 8px 10px; border: 1px solid #ddd; }
          tr:nth-child(even) { background: #faf5ff; }
          .date { color: #888; font-size: 13px; margin-bottom: 20px; }
          @media print { .no-print { display: none; } }
        </style>
      </head><body>
        <div class="no-print" style="background:#f3e8ff;padding:12px;border-radius:8px;margin-bottom:20px">
          <button onclick="window.print()" style="background:#7c3aed;color:#fff;border:none;padding:8px 16px;border-radius:6px;cursor:pointer;font-size:14px">🖨️ Imprimir</button>
        </div>
        <h1>🏛️ CondoGest — Relação de Utensílios</h1>
        <div class="date">Emitido em: ${new Date().toLocaleString('pt-BR')}</div>
        <table>
          <thead><tr><th>Utensílio</th><th>Quantidade</th><th>Estado</th><th>Observação</th></tr></thead>
          <tbody>
            ${utensilios.map(u => `<tr>
              <td>${u.nome}</td>
              <td style="text-align:center">${u.quantidade}</td>
              <td>${estadoLabel[u.estado] || u.estado}</td>
              <td>${u.observacao || '—'}</td>
            </tr>`).join('')}
          </tbody>
        </table>
        <p style="margin-top:30px;font-size:12px;color:#888">Total de itens: ${utensilios.length}</p>
      </body></html>
    `);
    win.document.close();
  };

  if (loading) return <div className="loading-overlay"><div className="spinner" style={{ width: 36, height: 36 }} /></div>;

  return (
    <div className="page-body">
      <div className="page-header">
        <div>
          <h2 className="page-title">📄 Documentos</h2>
          <p className="page-subtitle">Geração e impressão de documentos</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* Reserva do Salão */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">📅 Comprovante de Reserva</h3>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 16 }}>
            Gere um comprovante de reserva do salão de festas para impressão.
          </p>
          <div className="form-group">
            <label className="form-label">Selecionar Reserva</label>
            <select className="form-control" value={selectedReserva} onChange={e => setSelectedReserva(e.target.value)}>
              <option value="">Selecione uma reserva...</option>
              {reservas.filter(r => r.status !== 'CANCELADA').map(r => (
                <option key={r.id} value={r.id}>
                  #{r.id} — {new Date(r.data_evento + 'T00:00:00').toLocaleDateString('pt-BR')} — {r.usuario_nome}
                </option>
              ))}
            </select>
          </div>
          {reserva && (
            <div style={{ background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)', padding: 14, marginBottom: 16, fontSize: 13 }}>
              <div><strong>Condômino:</strong> {reserva.usuario_nome}</div>
              <div><strong>Data:</strong> {new Date(reserva.data_evento + 'T00:00:00').toLocaleDateString('pt-BR')}</div>
              <div><strong>Horário:</strong> {reserva.horario_inicio} — {reserva.horario_fim}</div>
              <div><strong>Convidados:</strong> {reserva.num_convidados}</div>
            </div>
          )}
          <button className="btn btn-primary" onClick={printReserva} disabled={!reserva}>
            🖨️ Gerar Comprovante
          </button>
        </div>

        {/* Relação de Utensílios */}
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">🍽️ Relação de Utensílios</h3>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: 13, marginBottom: 16 }}>
            Imprima a relação completa dos utensílios disponíveis na cozinha do salão de festas.
          </p>
          <div style={{ background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-sm)', padding: 14, marginBottom: 16, fontSize: 13 }}>
            <div>📦 <strong>{utensilios.length}</strong> itens cadastrados</div>
            <div>✅ <strong>{utensilios.filter(u => u.estado === 'DISPONIVEL').length}</strong> disponíveis</div>
            <div>🔄 <strong>{utensilios.filter(u => u.estado === 'EMPRESTADO').length}</strong> emprestados</div>
            <div>🔧 <strong>{utensilios.filter(u => u.estado === 'MANUTENCAO').length}</strong> em manutenção</div>
          </div>
          <button className="btn btn-primary" onClick={printUtensilios} disabled={utensilios.length === 0}>
            🖨️ Imprimir Relação
          </button>
        </div>
      </div>
    </div>
  );
}
