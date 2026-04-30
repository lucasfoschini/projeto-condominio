class Garagem {
  constructor({ id, numero, tipo, usuario_id, created_at }) {
    this.id = id;
    this.numero = numero;
    this.tipo = tipo; // FIXA | PRE_DETERMINADA | SORTEIO
    this.usuario_id = usuario_id ?? null;
    this.created_at = created_at;
  }

  estaDisponivel() {
    return this.usuario_id === null;
  }

  estaOcupada() {
    return this.usuario_id !== null;
  }

  ehParaSorteio() {
    return this.tipo === 'SORTEIO';
  }
}

module.exports = Garagem;
