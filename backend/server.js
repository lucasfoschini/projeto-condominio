const express = require('express');
const cors = require('cors');
const http = require('http');
const { initializeDatabase } = require('./database');
const { setupWebSocket } = require('./src/infrastructure/websocket/chatHandler');

const authRoutes = require('./src/infrastructure/http/routes/authRoutes');
const condominoRoutes = require('./src/infrastructure/http/routes/condominoRoutes');
const unidadeRoutes = require('./src/infrastructure/http/routes/unidadeRoutes');
const garagemRoutes = require('./src/infrastructure/http/routes/garagemRoutes');
const utensilioRoutes = require('./src/infrastructure/http/routes/utensilioRoutes');
const reservaRoutes = require('./src/infrastructure/http/routes/reservaRoutes');
const chatRoutes = require('./src/infrastructure/http/routes/chatRoutes');

// Inicializa banco e sobe servidor
async function main() {
  await initializeDatabase();

  const app = express();
  const server = http.createServer(app);

  app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
  app.use(express.json());

  // Rotas da API
  app.use('/api/auth', authRoutes);
  app.use('/api/condominos', condominoRoutes);
  app.use('/api/unidades', unidadeRoutes);
  app.use('/api/garagens', garagemRoutes);
  app.use('/api/utensilios', utensilioRoutes);
  app.use('/api/reservas', reservaRoutes);
  app.use('/api/chat', chatRoutes);

  // WebSocket para chat
  setupWebSocket(server);

  // Health check
  app.get('/api/health', (req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

  // 404 handler
  app.use((req, res) => res.status(404).json({ error: 'Rota não encontrada' }));

  // Error handler
  app.use((err, req, res, next) => {
    console.error('Erro:', err.message);
    res.status(err.status || 500).json({ error: err.message || 'Erro interno do servidor' });
  });

  const PORT = process.env.PORT || 3001;
  server.listen(PORT, () => {
    console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
    console.log(`🔌 WebSocket disponível em ws://localhost:${PORT}`);
  });
}

main().catch(err => { console.error('Erro fatal:', err); process.exit(1); });
