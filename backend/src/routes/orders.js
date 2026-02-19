/**
 * 📦 ROTAS DE PEDIDOS
 * ====================
 * GET    /api/orders              - Listar pedidos (cliente vê os seus, admin vê todos)
 * POST   /api/orders              - Criar pedido
 * GET    /api/orders/:id          - Ver pedido específico
 * PUT    /api/orders/:id          - Editar pedido (admin)
 * DELETE /api/orders/:id          - Excluir pedido (admin)
 * PATCH  /api/orders/:id/cancel   - Cancelar pedido (cliente)
 * GET    /api/orders/:id/logs     - Ver histórico do pedido (admin)
 */

const express = require('express');
const db = require('../database/db');
const { requireAuth, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Status válidos do sistema
const VALID_STATUSES = ['pending', 'production', 'finished', 'delivered', 'cancelled'];

// Função auxiliar: registrar log de ação
const logAction = (orderId, userId, action, details = {}) => {
  db.prepare(`
    INSERT INTO order_logs (order_id, user_id, action, details)
    VALUES (?, ?, ?, ?)
  `).run(orderId, userId, action, JSON.stringify(details));
};

// --------------------------------------------------
// GET /api/orders - Listar pedidos
// --------------------------------------------------
router.get('/', requireAuth, (req, res) => {
  const { status, date_from, date_to, page = 1, limit = 20 } = req.query;
  const offset = (page - 1) * limit;

  // Monta query dinamicamente baseada no role
  let query = `
    SELECT o.*, u.name as client_name, u.email as client_email, u.phone as client_phone
    FROM orders o
    LEFT JOIN users u ON o.user_id = u.id
    WHERE 1=1
  `;
  const params = [];

  // Clientes só veem seus próprios pedidos
  if (req.user.role !== 'admin') {
    query += ' AND o.user_id = ?';
    params.push(req.user.id);
  }

  // Filtros opcionais
  if (status) { query += ' AND o.status = ?'; params.push(status); }
  if (date_from) { query += ' AND o.created_at >= ?'; params.push(date_from); }
  if (date_to) { query += ' AND o.created_at <= ?'; params.push(date_to + ' 23:59:59'); }

  query += ' ORDER BY o.created_at DESC LIMIT ? OFFSET ?';
  params.push(Number(limit), Number(offset));

  const orders = db.prepare(query).all(...params);

  // Total para paginação
  let countQuery = 'SELECT COUNT(*) as total FROM orders o WHERE 1=1';
  const countParams = [];
  if (req.user.role !== 'admin') { countQuery += ' AND o.user_id = ?'; countParams.push(req.user.id); }
  if (status) { countQuery += ' AND o.status = ?'; countParams.push(status); }

  const { total } = db.prepare(countQuery).get(...countParams);

  res.json({ orders, total, page: Number(page), limit: Number(limit) });
});

// --------------------------------------------------
// POST /api/orders - Criar pedido
// --------------------------------------------------
router.post('/', requireAuth, (req, res) => {
  try {
    const { product, observations, delivery_date, user_id } = req.body;

    if (!product) {
      return res.status(400).json({ error: 'Produto é obrigatório' });
    }

    // Admin pode criar pedido para qualquer cliente
    // Cliente só cria para si mesmo
    const targetUserId = (req.user.role === 'admin' && user_id) ? user_id : req.user.id;

    const result = db.prepare(`
      INSERT INTO orders (user_id, product, observations, delivery_date, status)
      VALUES (?, ?, ?, ?, 'pending')
    `).run(targetUserId, product, observations || null, delivery_date || null);

    logAction(result.lastInsertRowid, req.user.id, 'order_created', { product });

    const order = db.prepare(`
      SELECT o.*, u.name as client_name FROM orders o
      LEFT JOIN users u ON o.user_id = u.id
      WHERE o.id = ?
    `).get(result.lastInsertRowid);

    res.status(201).json({ message: 'Pedido criado com sucesso!', order });

  } catch (error) {
    console.error('Erro ao criar pedido:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// --------------------------------------------------
// GET /api/orders/:id - Ver pedido específico
// --------------------------------------------------
router.get('/:id', requireAuth, (req, res) => {
  const order = db.prepare(`
    SELECT o.*, u.name as client_name, u.email as client_email, u.phone as client_phone
    FROM orders o LEFT JOIN users u ON o.user_id = u.id
    WHERE o.id = ?
  `).get(req.params.id);

  if (!order) return res.status(404).json({ error: 'Pedido não encontrado' });

  // Cliente só pode ver seus próprios pedidos
  if (req.user.role !== 'admin' && order.user_id !== req.user.id) {
    return res.status(403).json({ error: 'Acesso negado' });
  }

  res.json({ order });
});

// --------------------------------------------------
// PUT /api/orders/:id - Editar pedido (admin only)
// --------------------------------------------------
router.put('/:id', requireAdmin, (req, res) => {
  try {
    const { product, observations, status, delivery_date } = req.body;
    const { id } = req.params;

    const existing = db.prepare('SELECT * FROM orders WHERE id = ?').get(id);
    if (!existing) return res.status(404).json({ error: 'Pedido não encontrado' });

    if (status && !VALID_STATUSES.includes(status)) {
      return res.status(400).json({ error: 'Status inválido' });
    }

    db.prepare(`
      UPDATE orders SET
        product = COALESCE(?, product),
        observations = COALESCE(?, observations),
        status = COALESCE(?, status),
        delivery_date = COALESCE(?, delivery_date),
        updated_at = datetime('now', 'localtime')
      WHERE id = ?
    `).run(product, observations, status, delivery_date, id);

    // Log se o status mudou
    if (status && status !== existing.status) {
      logAction(id, req.user.id, 'status_changed', {
        from: existing.status,
        to: status
      });
    }

    const updated = db.prepare(`
      SELECT o.*, u.name as client_name FROM orders o
      LEFT JOIN users u ON o.user_id = u.id WHERE o.id = ?
    `).get(id);

    res.json({ message: 'Pedido atualizado!', order: updated });

  } catch (error) {
    console.error('Erro ao atualizar pedido:', error);
    res.status(500).json({ error: 'Erro interno do servidor' });
  }
});

// --------------------------------------------------
// DELETE /api/orders/:id - Excluir pedido (admin only)
// --------------------------------------------------
router.delete('/:id', requireAdmin, (req, res) => {
  const existing = db.prepare('SELECT id FROM orders WHERE id = ?').get(req.params.id);
  if (!existing) return res.status(404).json({ error: 'Pedido não encontrado' });

  db.prepare('DELETE FROM orders WHERE id = ?').run(req.params.id);
  res.json({ message: 'Pedido excluído com sucesso' });
});

// --------------------------------------------------
// PATCH /api/orders/:id/cancel - Cancelar pedido
// --------------------------------------------------
router.patch('/:id/cancel', requireAuth, (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);

  if (!order) return res.status(404).json({ error: 'Pedido não encontrado' });
  if (req.user.role !== 'admin' && order.user_id !== req.user.id) {
    return res.status(403).json({ error: 'Acesso negado' });
  }
  if (order.status === 'cancelled') {
    return res.status(400).json({ error: 'Pedido já está cancelado' });
  }

  db.prepare(`
    UPDATE orders SET status = 'cancelled', updated_at = datetime('now', 'localtime') WHERE id = ?
  `).run(req.params.id);

  logAction(req.params.id, req.user.id, 'order_cancelled', { previous_status: order.status });

  res.json({ message: 'Pedido cancelado com sucesso' });
});

// --------------------------------------------------
// GET /api/orders/:id/logs - Histórico do pedido (admin)
// --------------------------------------------------
router.get('/:id/logs', requireAdmin, (req, res) => {
  const logs = db.prepare(`
    SELECT l.*, u.name as user_name FROM order_logs l
    LEFT JOIN users u ON l.user_id = u.id
    WHERE l.order_id = ?
    ORDER BY l.created_at DESC
  `).all(req.params.id);

  res.json({ logs });
});

module.exports = router;
