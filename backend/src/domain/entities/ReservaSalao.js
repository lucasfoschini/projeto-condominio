class ReservaSalao {
  constructor({ id, usuario_id, data_evento, horario_inicio, horario_fim, descricao, num_convidados, status, created_at }) {
    this.id = id;
    this.usuario_id = usuario_id;
    this.data_evento = data_evento;
    this.horario_inicio = horario_inicio;
    this.horario_fim = horario_fim;
    this.descricao = descricao;
    this.num_convidados = num_convidados ?? 0;
    this.status = status ?? 'PENDENTE'; // PENDENTE | APROVADA | CANCELADA
    this.created_at = created_at;
  }

  podeSerCancelada() {
    return this.status !== 'CANCELADA';
  }
}

module.exports = ReservaSalao;
