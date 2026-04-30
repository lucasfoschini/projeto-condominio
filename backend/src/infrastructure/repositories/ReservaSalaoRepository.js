const { dbRun, dbGet, dbAll } = require('../../../database');

const ReservaSalaoRepository = {
  async findAll() {
    return dbAll(`
      SELECT r.*, u.nome AS usuario_nome, u.email AS usuario_email, un.numero AS unidade_numero
      FROM reservas_salao r
      LEFT JOIN usuarios u ON r.usuario_id = u.id
      LEFT JOIN unidades un ON u.unidade_id = un.id
      ORDER BY r.data_evento DESC`, []);
  },
  async findById(id) {
    return dbGet(`
      SELECT r.*, u.nome AS usuario_nome, un.numero AS unidade_numero
      FROM reservas_salao r
      LEFT JOIN usuarios u ON r.usuario_id = u.id
      LEFT JOIN unidades un ON u.unidade_id = un.id
      WHERE r.id=?`, [id]);
  },
  async findByUsuario(usuario_id) {
    return dbAll('SELECT * FROM reservas_salao WHERE usuario_id=? ORDER BY data_evento DESC', [usuario_id]);
  },
  async checkConflito(data_evento, horario_inicio, horario_fim, excludeId = null) {
    if (excludeId) {
      return dbGet(
        "SELECT * FROM reservas_salao WHERE data_evento=? AND status!='CANCELADA' AND id!=? AND NOT (horario_fim<=? OR horario_inicio>=?)",
        [data_evento, excludeId, horario_inicio, horario_fim]);
    }
    return dbGet(
      "SELECT * FROM reservas_salao WHERE data_evento=? AND status!='CANCELADA' AND NOT (horario_fim<=? OR horario_inicio>=?)",
      [data_evento, horario_inicio, horario_fim]);
  },
  async create({ usuario_id, data_evento, horario_inicio, horario_fim, descricao, num_convidados }) {
    const r = await dbRun(
      'INSERT INTO reservas_salao (usuario_id,data_evento,horario_inicio,horario_fim,descricao,num_convidados) VALUES (?,?,?,?,?,?)',
      [usuario_id, data_evento, horario_inicio, horario_fim, descricao ?? null, num_convidados ?? 0]);
    return this.findById(r.lastID);
  },
  async updateStatus(id, status) {
    await dbRun('UPDATE reservas_salao SET status=? WHERE id=?', [status, id]);
    return this.findById(id);
  },
  async delete(id) { return dbRun('DELETE FROM reservas_salao WHERE id=?', [id]); },
  async count() { return dbGet("SELECT COUNT(*) as total FROM reservas_salao WHERE status!='CANCELADA'", []); },
};

module.exports = ReservaSalaoRepository;
