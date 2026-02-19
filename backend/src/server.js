/**
 * 🚀 SERVIDOR PRINCIPAL - PICOTES PERSONALIZADOS
 * ================================================
 * Ponto de entrada do backend.
 * Configura Express, middlewares e rotas.
 */

require('dotenv').config(); // Carrega variáveis do .env SEMPRE primeiro

const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const ordersRoutes = require('./routes/orders');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3001;

// --------------------------------------------------
// MIDDLEWARES GLOBAIS
// --------------------------------------------------

// CORS: permite que o frontend (diferente porta/domínio) acesse a API
app.use(cors({
  origin: process.env.ALLOWED_ORIGIN || 'http://localhost:5173',
  credentials: true,
}));

// Parse de JSON: permite ler req.body como objeto
app.use(express.json());

// Log simples de requisições (em produção, use winston ou pino)
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleString()}] ${req.method} ${req.path}`);
  next();
});

// --------------------------------------------------
// ROTAS
// --------------------------------------------------
app.use('/api/auth', authRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/admin', adminRoutes);

// Rota de health check - para verificar se o server está rodando
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Picotes Personalizados API rodando!',
    timestamp: new Date().toISOString()
  });
});

// Handler de rotas não encontradas
app.use((req, res) => {
  res.status(404).json({ error: 'Rota não encontrada' });
});

// Handler global de erros
app.use((err, req, res, next) => {
  console.error('Erro não tratado:', err);
  res.status(500).json({ error: 'Erro interno do servidor' });
});

// --------------------------------------------------
// INICIALIZAR SERVIDOR
// --------------------------------------------------
app.listen(PORT, () => {
  console.log(`\n🌸 Picotes Personalizados API`);
  console.log(`✅ Rodando em: http://localhost:${PORT}`);
  console.log(`📦 Ambiente: ${process.env.NODE_ENV || 'development'}`);
  console.log(`\nEndpoints disponíveis:`);
  console.log(`  POST /api/auth/register`);
  console.log(`  POST /api/auth/login`);
  console.log(`  GET  /api/auth/me`);
  console.log(`  GET  /api/orders`);
  console.log(`  POST /api/orders`);
  console.log(`  GET  /api/admin/dashboard`);
  console.log(`  GET  /api/admin/users\n`);
});

module.exports = app;
