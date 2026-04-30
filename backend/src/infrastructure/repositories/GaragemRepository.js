const { dbRun, dbGet, dbAll } = require('../../../database');

const GaragemRepository = {
  async findAll() {
    return dbAll(`
      SELECT g.*, u.nome AS usuario_nome, u.papel AS usuario_papel, un.numero AS unidade_numero
      FROM garagens g
      LEFT JOIN usuarios u ON g.usuario_id = u.id
      LEFT JOIN unidades un ON u.unidade_id = un.id
      ORDER BY g.numero`, []);
  },
  async findById(id) {
    return dbGet(`SELECT g.*, u.nome AS usuario_nome FROM garagens g
      LEFT JOIN usuarios u ON g.usuario_id = u.id WHERE g.id=?`, [id]);
  },
  async findByNumero(numero) { return dbGet('SELECT * FROM garagens WHERE numero=?', [numero]); },
  async findDisponivelParaSorteio() {
    return dbAll("SELECT * FROM garagens WHERE tipo='SORTEIO' AND usuario_id IS NULL ORDER BY id", []);
  },
  async findByUsuario(usuario_id) { return dbGet('SELECT * FROM garagens WHERE usuario_id=?', [usuario_id]); },
  async create({ numero, tipo }) {
    const r = await dbRun('INSERT INTO garagens (numero,tipo) VALUES (?,?)', [numero, tipo ?? 'SORTEIO']);
    return this.findById(r.lastID);
  },
  async update(id, { numero, tipo }) {
    await dbRun('UPDATE garagens SET numero=?,tipo=? WHERE id=?', [numero, tipo, id]);
    return this.findById(id);
  },
  async atribuir(id, usuario_id) {
    await dbRun('UPDATE garagens SET usuario_id=? WHERE id=?', [usuario_id, id]);
    return this.findById(id);
  },
  async liberar(id) {
    await dbRun('UPDATE garagens SET usuario_id=NULL WHERE id=?', [id]);
    return this.findById(id);
  },
  async liberarPorUsuario(usuario_id) {
    return dbRun('UPDATE garagens SET usuario_id=NULL WHERE usuario_id=?', [usuario_id]);
  },
  async delete(id) { return dbRun('DELETE FROM garagens WHERE id=?', [id]); },
  async saveSorteio({ resultado_json, realizado_por }) {
    const r = await dbRun('INSERT INTO sorteios (resultado_json, realizado_por) VALUES (?,?)',
      [JSON.stringify(resultado_json), realizado_por]);
    return r.lastID;
  },
  async findSorteios() {
    const rows = await dbAll(`
      SELECT s.*, u.nome AS realizado_por_nome
      FROM sorteios s LEFT JOIN usuarios u ON s.realizado_por = u.id
      ORDER BY s.data DESC LIMIT 20`, []);
    return rows.map(s => ({ ...s, resultado_json: JSON.parse(s.resultado_json) }));
  },
  async count() { return dbGet('SELECT COUNT(*) as total FROM garagens', []); },
  async countDisponiveis() { return dbGet('SELECT COUNT(*) as total FROM garagens WHERE usuario_id IS NULL', []); },
};

module.exports = GaragemRepository;
