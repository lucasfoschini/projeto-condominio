const { dbRun, dbGet, dbAll } = require('../../../database');

const UtensilioRepository = {
  async findAll() { return dbAll('SELECT * FROM utensilios ORDER BY nome', []); },
  async findById(id) { return dbGet('SELECT * FROM utensilios WHERE id=?', [id]); },
  async create({ nome, quantidade, estado, observacao }) {
    const r = await dbRun('INSERT INTO utensilios (nome,quantidade,estado,observacao) VALUES (?,?,?,?)',
      [nome, quantidade ?? 1, estado ?? 'DISPONIVEL', observacao ?? null]);
    return this.findById(r.lastID);
  },
  async update(id, { nome, quantidade, estado, observacao }) {
    await dbRun('UPDATE utensilios SET nome=?,quantidade=?,estado=?,observacao=? WHERE id=?',
      [nome, quantidade, estado, observacao ?? null, id]);
    return this.findById(id);
  },
  async delete(id) { return dbRun('DELETE FROM utensilios WHERE id=?', [id]); },
  async count() { return dbGet('SELECT COUNT(*) as total FROM utensilios', []); },
};

module.exports = UtensilioRepository;
