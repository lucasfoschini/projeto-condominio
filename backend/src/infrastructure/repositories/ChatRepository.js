const { dbRun, dbGet, dbAll } = require('../../../database');

const ChatRepository = {
  async findHistorico(limit = 100) {
    const rows = await dbAll(`
      SELECT m.id, m.mensagem, m.created_at,
             u.id AS usuario_id, u.nome AS usuario_nome, u.papel AS usuario_papel,
             un.numero AS unidade_numero
      FROM mensagens_chat m
      JOIN usuarios u ON m.usuario_id = u.id
      LEFT JOIN unidades un ON u.unidade_id = un.id
      ORDER BY m.created_at DESC LIMIT ?`, [limit]);
    return rows.reverse();
  },
  async save({ usuario_id, mensagem }) {
    const r = await dbRun('INSERT INTO mensagens_chat (usuario_id,mensagem) VALUES (?,?)', [usuario_id, mensagem]);
    return dbGet(`
      SELECT m.*, u.nome AS usuario_nome, u.papel AS usuario_papel, un.numero AS unidade_numero
      FROM mensagens_chat m
      JOIN usuarios u ON m.usuario_id = u.id
      LEFT JOIN unidades un ON u.unidade_id = un.id
      WHERE m.id=?`, [r.lastID]);
  },
  async count() { return dbGet('SELECT COUNT(*) as total FROM mensagens_chat', []); },
};

module.exports = ChatRepository;
