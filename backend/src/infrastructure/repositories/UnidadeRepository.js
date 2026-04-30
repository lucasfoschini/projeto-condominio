const { dbRun, dbGet, dbAll } = require('../../../database');

const UnidadeRepository = {
  async findAll() {
    return dbAll(`
      SELECT u.*, COUNT(usr.id) AS num_moradores
      FROM unidades u LEFT JOIN usuarios usr ON usr.unidade_id = u.id
      GROUP BY u.id ORDER BY u.numero`, []);
  },
  async findById(id) { return dbGet('SELECT * FROM unidades WHERE id=?', [id]); },
  async findByNumero(numero) { return dbGet('SELECT * FROM unidades WHERE numero=?', [numero]); },
  async create({ numero, andar, descricao }) {
    const r = await dbRun('INSERT INTO unidades (numero,andar,descricao) VALUES (?,?,?)',
      [numero, andar ?? null, descricao ?? null]);
    return this.findById(r.lastID);
  },
  async update(id, { numero, andar, descricao }) {
    await dbRun('UPDATE unidades SET numero=?,andar=?,descricao=? WHERE id=?',
      [numero, andar ?? null, descricao ?? null, id]);
    return this.findById(id);
  },
  async delete(id) { return dbRun('DELETE FROM unidades WHERE id=?', [id]); },
  async count() { return dbGet('SELECT COUNT(*) as total FROM unidades', []); },
};

module.exports = UnidadeRepository;
