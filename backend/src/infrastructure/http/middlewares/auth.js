const jwt = require('jsonwebtoken');
const usuarioRepository = require('../../repositories/UsuarioRepository');

const JWT_SECRET = process.env.JWT_SECRET || 'condominio_secret_key_2025';

async function authMiddleware(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token não fornecido' });
  }
  const token = header.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const usuario = await usuarioRepository.findById(decoded.id);
    if (!usuario) return res.status(401).json({ error: 'Usuário não encontrado' });
    const { senha_hash, ...usuarioSemSenha } = usuario;
    req.usuario = usuarioSemSenha;
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido ou expirado' });
  }
}

function requireRole(...papeis) {
  return (req, res, next) => {
    if (!req.usuario) return res.status(401).json({ error: 'Não autenticado' });
    if (!papeis.includes(req.usuario.papel)) {
      return res.status(403).json({ error: 'Permissão insuficiente' });
    }
    next();
  };
}

module.exports = { authMiddleware, requireRole };
