/**
 * 🔑 ROTAS DE AUTENTICAÇÃO
 * =========================
 * POST /api/auth/register  - Registrar novo usuário
 * POST /api/auth/login     - Fazer login
 * GET  /api/auth/me        - Dados do usuário logado
 */

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../database/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// --------------------------------------------------
// POST /api/auth/register
// Criar nova conta de cliente
// --------------------------------------------------
router.post('/register', (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    // Validações básicas
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Nome, email e senha são obrigatórios' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Senha deve ter pelo menos 6 caracteres' });
    }

    // Verifica se email já existe
    const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
    if (existing) {
      return res.status(409).json({ error: 'Email já cadastrado' });
    }

    // Hash da senha (NUNCA salvar senha pura!)
    const hashedPassword = bcrypt.hashSync(password, 10);

    // Insere o usuário no banco
    const result = db.prepare(`
      INSERT INTO users (name, email, phone, password, role)
      VALUES (?, ?, ?, ?, 'client')
    `).run(name, email, phone || null, hashedPassword);

    // Gera o token JWT para login automático após registro
    const token = jwt.sign(
      { id: result.lastInsertRowid, name, email, role: 'client' },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.status(201).json({
      message: 'Conta criada com sucesso!',
      token,
      user: { id: result.lastInsertRowid, name, email, role: 'client' }
    });

  } catch (error) {
    console.error('Erro no registro:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// --------------------------------------------------
// POST /api/auth/login
// Fazer login
// --------------------------------------------------
router.post('/login', (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email e senha são obrigatórios' });
    }

    // Busca usuário pelo email
    const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);

    if (!user) {
      // Mensagem genérica por segurança (não revelamos se o email existe)
      return res.status(401).json({ error: 'Email ou senha incorretos' });
    }

    // Compara senha com o hash salvo
    const validPassword = bcrypt.compareSync(password, user.password);
    if (!validPassword) {
      return res.status(401).json({ error: 'Email ou senha incorretos' });
    }

    // Gera token JWT
    const token = jwt.sign(
      { id: user.id, name: user.name, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
    );

    res.json({
      message: 'Login realizado com sucesso!',
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });

  } catch (error) {
    console.error('Erro no login:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// --------------------------------------------------
// GET /api/auth/me
// Retorna dados do usuário logado (requer token)
// --------------------------------------------------
router.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?')
    .get(req.user.id);

  if (!user) {
    return res.status(404).json({ error: 'Usuário não encontrado' });
  }

  res.json({ user });
});

module.exports = router;
