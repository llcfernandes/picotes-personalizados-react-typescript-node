/**
 * 👩‍💼 ROTAS ADMINISTRATIVAS
 * ===========================
 * GET  /api/admin/dashboard  - Dados do dashboard
 * GET  /api/admin/users      - Listar usuários
 * PUT  /api/admin/users/:id  - Editar usuário
 * DELETE /api/admin/users/:id - Excluir usuário
 */

const express = require('express');
const db = require('../database/db');
const { requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Todas as rotas aqui exigem ser ADMIN
router.use(requireAdmin);

// --------------------------------------------------
// GET /api/admin/dashboard
// Dados para o painel administrativo
// --------------------------------------------------
router.get('/dashboard', (req, res) => {
  // Total de pedidos por status
  const ordersByStatus = db.prepare(`
    SELECT status, COUNT(*) as count FROM orders GROUP BY status
  `).all();

  // Total geral de pedidos
  const { total_orders } = db.prepare('SELECT COUNT(*) as total_orders FROM orders').get();

  // Total de clientes
  const { total_clients } = db.prepare(
    "SELECT COUNT(*) as total_clients FROM users WHERE role = 'client'"
  ).get();

  // Pedidos por mês (últimos 6 meses)
  const ordersByMonth = db.prepare(`
    SELECT
      strftime('%Y-%m', created_at) as month,
      COUNT(*) as count
    FROM orders
    WHERE created_at >= date('now', '-6 months')
    GROUP BY month
    ORDER BY month
  `).all();

  // Últimos 5 pedidos
  const recentOrders = db.prepare(`
    SELECT o.*, u.name as client_name FROM orders o
    LEFT JOIN users u ON o.user_id = u.id
    ORDER BY o.created_at DESC LIMIT 5
  `).all();

  res.json({
    stats: {
      total_orders,
      total_clients,
      by_status: ordersByStatus,
    },
    orders_by_month: ordersByMonth,
    recent_orders: recentOrders,
  });
});

// --------------------------------------------------
// GET /api/admin/users - Listar usuários
// --------------------------------------------------
router.get('/users', (req, res) => {
  const { role, search } = req.query;

  let query = 'SELECT id, name, email, phone, role, created_at FROM users WHERE 1=1';
  const params = [];

  if (role) { query += ' AND role = ?'; params.push(role); }
  if (search) {
    query += ' AND (name LIKE ? OR email LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  query += ' ORDER BY created_at DESC';

  const users = db.prepare(query).all(...params);
  res.json({ users });
});

// --------------------------------------------------
// PUT /api/admin/users/:id - Editar usuário
// --------------------------------------------------
router.put('/users/:id', (req, res) => {
  const { name, email, phone, role } = req.body;
  const { id } = req.params;

  db.prepare(`
    UPDATE users SET
      name = COALESCE(?, name),
      email = COALESCE(?, email),
      phone = COALESCE(?, phone),
      role = COALESCE(?, role),
      updated_at = datetime('now', 'localtime')
    WHERE id = ?
  `).run(name, email, phone, role, id);

  res.json({ message: 'Usuário atualizado!' });
});

// --------------------------------------------------
// DELETE /api/admin/users/:id - Excluir usuário
// --------------------------------------------------
router.delete('/users/:id', (req, res) => {
  // Proteção: não pode excluir a si mesmo
  if (Number(req.params.id) === req.user.id) {
    return res.status(400).json({ error: 'Você não pode excluir sua própria conta' });
  }

  db.prepare('DELETE FROM users WHERE id = ?').run(req.params.id);
  res.json({ message: 'Usuário excluído com sucesso' });
});

module.exports = router;
