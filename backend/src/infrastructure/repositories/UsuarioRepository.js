const { dbRun, dbGet, dbAll } = require('../../../database');

const UsuarioRepository = {
  async findByEmail(email) {
    return dbGet(`
      SELECT u.*, un.numero AS unidade_numero
      FROM usuarios u LEFT JOIN unidades un ON u.unidade_id = un.id
      WHERE u.email = ?`, [email]);
  },
  async findById(id) {
    return dbGet(`
      SELECT u.*, un.numero AS unidade_numero
      FROM usuarios u LEFT JOIN unidades un ON u.unidade_id = un.id
      WHERE u.id = ?`, [id]);
  },
  async findAll() {
    return dbAll(`
      SELECT u.id, u.nome, u.email, u.papel, u.num_veiculos, u.created_at,
             u.unidade_id, un.numero AS unidade_numero
      FROM usuarios u LEFT JOIN unidades un ON u.unidade_id = un.id
      ORDER BY u.nome`, []);
  },
  async findCondominos() {
    return dbAll(`
      SELECT u.id, u.nome, u.email, u.papel, u.num_veiculos, u.created_at,
             u.unidade_id, un.numero AS unidade_numero,
             GROUP_CONCAT(g.numero, ', ') AS garagens_numeros,
             GROUP_CONCAT(g.tipo, ', ') AS garagens_tipos,
             MAX(g.id) AS garagem_id
      FROM usuarios u
      LEFT JOIN unidades un ON u.unidade_id = un.id
      LEFT JOIN garagens g ON g.usuario_id = u.id
      WHERE u.papel = 'CONDOMINO'
      GROUP BY u.id
      ORDER BY u.nome`, []);
  },
  async create({ nome, email, senha_hash, papel, unidade_id, num_veiculos }) {
    const r = await dbRun(
      'INSERT INTO usuarios (nome, email, senha_hash, papel, unidade_id, num_veiculos) VALUES (?,?,?,?,?,?)',
      [nome, email, senha_hash, papel, unidade_id ?? null, num_veiculos ?? 1]);
    return this.findById(r.lastID);
  },
  async update(id, { nome, email, papel, unidade_id, num_veiculos }) {
    await dbRun('UPDATE usuarios SET nome=?,email=?,papel=?,unidade_id=?,num_veiculos=? WHERE id=?',
      [nome, email, papel, unidade_id ?? null, num_veiculos, id]);
    return this.findById(id);
  },
  async updateSenha(id, senha_hash) {
    return dbRun('UPDATE usuarios SET senha_hash=? WHERE id=?', [senha_hash, id]);
  },
  async delete(id) {
    return dbRun('DELETE FROM usuarios WHERE id=?', [id]);
  },
  async countByRole() {
    return dbAll('SELECT papel, COUNT(*) as total FROM usuarios GROUP BY papel', []);
  },
};

module.exports = UsuarioRepository;
