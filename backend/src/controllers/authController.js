/**
 * CONTROLLER DE AUTENTICAÇÃO
 * Lógica de registro, login e perfil do usuário
 */
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../database/connection');

// POST /api/auth/register
const register = (req, res) => {
  const { name, email, phone, password } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Nome, email e senha são obrigatórios.' });
  if (password.length < 6) return res.status(400).json({ error: 'Senha deve ter no mínimo 6 caracteres.' });

  const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email.toLowerCase());
  if (existing) return res.status(409).json({ error: 'Este email já está cadastrado.' });

  const hashed = bcrypt.hashSync(password, 10);
  const result = db.prepare('INSERT INTO users (name, email, phone, password, role) VALUES (?, ?, ?, ?, "client")').run(name, email.toLowerCase(), phone || null, hashed);

  const token = jwt.sign({ id: result.lastInsertRowid, name, email, role: 'client' }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.status(201).json({ message: 'Conta criada!', token, user: { id: result.lastInsertRowid, name, email, role: 'client' } });
};

// POST /api/auth/login
const login = (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email e senha são obrigatórios.' });

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: 'Email ou senha incorretos.' });
  }

  const token = jwt.sign({ id: user.id, name: user.name, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.json({ message: 'Login realizado!', token, user: { id: user.id, name: user.name, email: user.email, role: user.role, phone: user.phone } });
};

// GET /api/auth/me
const getMe = (req, res) => {
  const user = db.prepare('SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?').get(req.user.id);
  if (!user) return res.status(404).json({ error: 'Usuário não encontrado.' });
  res.json(user);
};

module.exports = { register, login, getMe };
