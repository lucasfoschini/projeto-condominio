const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const usuarioRepository = require('../../../infrastructure/repositories/UsuarioRepository');

const JWT_SECRET = process.env.JWT_SECRET || 'condominio_secret_key_2025';

const LoginUseCase = {
  async execute({ email, senha }) {
    if (!email || !senha) throw { status: 400, message: 'Email e senha são obrigatórios' };
    const usuario = await usuarioRepository.findByEmail(email);
    if (!usuario) throw { status: 401, message: 'Credenciais inválidas' };
    const senhaCorreta = await bcrypt.compare(senha, usuario.senha_hash);
    if (!senhaCorreta) throw { status: 401, message: 'Credenciais inválidas' };
    const token = jwt.sign(
      { id: usuario.id, email: usuario.email, papel: usuario.papel },
      JWT_SECRET, { expiresIn: '8h' }
    );
    const { senha_hash, ...usuarioSemSenha } = usuario;
    return { token, usuario: usuarioSemSenha };
  }
};

module.exports = LoginUseCase;
