// =============================================================
// src/controllers/usuariosController.js
// =============================================================

const { db } = require('../config/database');
const bcrypt = require('bcryptjs');

// Listar todos os usuários (somente admin)
function listarUsuarios(req, res) {
  const { role } = req.query;
  let query = 'SELECT id, nome, email, telefone, role, ativo, criado_em FROM usuarios WHERE 1=1';
  const params = [];

  if (role) {
    query += ' AND role = ?';
    params.push(role);
  }

  query += ' ORDER BY criado_em DESC';
  const usuarios = db.prepare(query).all(...params);
  res.json({ usuarios });
}

// Buscar um usuário
function buscarUsuario(req, res) {
  const usuario = db.prepare(
    'SELECT id, nome, email, telefone, role, ativo, criado_em FROM usuarios WHERE id = ?'
  ).get(req.params.id);

  if (!usuario) return res.status(404).json({ erro: 'Usuário não encontrado.' });
  
  // Busca pedidos do usuário
  const pedidos = db.prepare('SELECT * FROM pedidos WHERE cliente_id = ? ORDER BY criado_em DESC').all(req.params.id);

  res.json({ usuario, pedidos });
}

// Atualizar usuário (admin pode alterar role)
function atualizarUsuario(req, res) {
  const { id } = req.params;
  const { nome, telefone, role, ativo } = req.body;

  // Admin não pode rebaixar a si mesmo
  if (parseInt(id) === req.usuario.id && role === 'cliente') {
    return res.status(400).json({ erro: 'Você não pode remover seu próprio acesso de admin.' });
  }

  db.prepare(`
    UPDATE usuarios SET
      nome = COALESCE(?, nome),
      telefone = COALESCE(?, telefone),
      role = COALESCE(?, role),
      ativo = COALESCE(?, ativo),
      atualizado_em = datetime('now', 'localtime')
    WHERE id = ?
  `).run(nome, telefone, role, ativo, id);

  res.json({ mensagem: 'Usuário atualizado com sucesso!' });
}

// Criar admin adicional
function criarAdmin(req, res) {
  const { nome, email, senha } = req.body;

  if (!nome || !email || !senha) {
    return res.status(400).json({ erro: 'Nome, email e senha são obrigatórios.' });
  }

  const existente = db.prepare('SELECT id FROM usuarios WHERE email = ?').get(email);
  if (existente) return res.status(409).json({ erro: 'E-mail já cadastrado.' });

  const senhaHash = bcrypt.hashSync(senha, 10);
  const resultado = db.prepare(`
    INSERT INTO usuarios (nome, email, senha_hash, role) VALUES (?, ?, ?, 'admin')
  `).run(nome, email.toLowerCase(), senhaHash);

  res.status(201).json({ mensagem: 'Admin criado com sucesso!', id: resultado.lastInsertRowid });
}

module.exports = { listarUsuarios, buscarUsuario, atualizarUsuario, criarAdmin };
