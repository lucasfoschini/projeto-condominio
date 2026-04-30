const WebSocket = require('ws');
const jwt = require('jsonwebtoken');
const chatRepository = require('../repositories/ChatRepository');
const usuarioRepository = require('../repositories/UsuarioRepository');

const JWT_SECRET = process.env.JWT_SECRET || 'condominio_secret_key_2025';

function setupWebSocket(server) {
  const wss = new WebSocket.Server({ server, path: '/ws/chat' });

  wss.on('connection', async (ws, req) => {
    const url = new URL(req.url, 'ws://localhost');
    const token = url.searchParams.get('token');

    let usuario = null;
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      usuario = await usuarioRepository.findById(decoded.id);
      if (!usuario) throw new Error('Usuário não encontrado');
    } catch {
      ws.close(1008, 'Token inválido');
      return;
    }

    console.log(`💬 [Chat] ${usuario.nome} conectou`);

    ws.on('message', async (data) => {
      try {
        const { mensagem } = JSON.parse(data);
        if (!mensagem || mensagem.trim().length === 0) return;

        const saved = await chatRepository.save({ usuario_id: usuario.id, mensagem: mensagem.trim() });

        const payload = JSON.stringify({
          type: 'message',
          data: {
            id: saved.id,
            mensagem: saved.mensagem,
            created_at: saved.created_at,
            usuario_id: usuario.id,
            usuario_nome: usuario.nome,
            usuario_papel: usuario.papel,
            unidade_numero: usuario.unidade_numero || null,
          }
        });

        wss.clients.forEach(client => {
          if (client.readyState === WebSocket.OPEN) client.send(payload);
        });
      } catch (err) {
        console.error('Erro no chat:', err.message);
      }
    });

    ws.on('close', () => console.log(`💬 [Chat] ${usuario.nome} desconectou`));
  });

  console.log('🔌 WebSocket (chat) em /ws/chat');
}

module.exports = { setupWebSocket };
