/**
 * 🔐 MIDDLEWARE DE AUTENTICAÇÃO
 * ==============================
 * Middleware = função que roda ANTES da rota principal
 * Verifica se o usuário está logado e tem permissão
 *
 * Como funciona o JWT (JSON Web Token)?
 * 1. No login, o server gera um "token" (como um crachá digital)
 * 2. O frontend guarda esse token (localStorage)
 * 3. Em cada requisição protegida, o frontend envia o token no header
 * 4. Este middleware valida o token antes de continuar
 *
 * Estrutura do token:
 * Header.Payload.Signature
 * - Header: tipo de algoritmo
 * - Payload: dados do usuário (id, role, name)
 * - Signature: verificação de integridade (usa JWT_SECRET)
 */

const jwt = require('jsonwebtoken');

// Verifica se o usuário está autenticado
const requireAuth = (req, res, next) => {
  try {
    // O token vem no header Authorization: "Bearer <token>"
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        error: 'Token não fornecido',
        message: 'Faça login para acessar este recurso'
      });
    }

    // Remove o "Bearer " e fica só com o token
    const token = authHeader.split(' ')[1];

    // Verifica e decodifica o token usando o JWT_SECRET
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Adiciona os dados do usuário na requisição para usar nas rotas
    req.user = decoded;
    next(); // Continua para a rota

  } catch (error) {
    // Token expirado ou inválido
    return res.status(401).json({
      error: 'Token inválido',
      message: 'Sessão expirada. Faça login novamente.'
    });
  }
};

// Verifica se o usuário é ADMIN
const requireAdmin = (req, res, next) => {
  // Primeiro verifica autenticação
  requireAuth(req, res, () => {
    if (req.user.role !== 'admin') {
      return res.status(403).json({
        error: 'Acesso negado',
        message: 'Você não tem permissão para acessar este recurso'
      });
    }
    next();
  });
};

module.exports = { requireAuth, requireAdmin };
