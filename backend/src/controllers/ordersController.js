/**
 * CONTROLLER DE PEDIDOS
 * CRUD completo + logs de mudanças
 */
const db = require('../database/connection');

// Gera número de pedido automático: PIC-2024-001
const generateOrderNumber = () => {
  const year = new Date().getFullYear();
  const last = db.prepare("SELECT order_number FROM orders WHERE order_number LIKE ? ORDER BY id DESC LIMIT 1").get(`PIC-${year}-%`);
  if (!last) return `PIC-${year}-001`;
  const num = parseInt(last.order_number.split('-')[2]) + 1;
  return `PIC-${year}-${String(num).padStart(3, '0')}`;
};

// Registra log de alteração
const logChange = (orderId, action, oldValue, newValue, changedBy) => {
  db.prepare('INSERT INTO order_logs (order_id, action, old_value, new_value, changed_by) VALUES (?, ?, ?, ?, ?)').run(orderId, action, oldValue, newValue, changedBy);
};

// GET /api/orders - Lista pedidos (admin vê todos, cliente vê só os seus)
const getOrders = (req, res) => {
  const { status, date_from, date_to } = req.query;
  let query, params;

  if (req.user.role === 'admin') {
    query = `SELECT o.*, u.name as client_name, u.email as client_email, u.phone as client_phone
             FROM orders o JOIN users u ON o.user_id = u.id WHERE 1=1`;
    params = [];
  } else {
    query = `SELECT o.*, u.name as client_name FROM orders o JOIN users u ON o.user_id = u.id WHERE o.user_id = ?`;
    params = [req.user.id];
  }

  if (status) { query += ' AND o.status = ?'; params.push(status); }
  if (date_from) { query += ' AND o.created_at >= ?'; params.push(date_from); }
  if (date_to) { query += ' AND o.created_at <= ?'; params.push(date_to + ' 23:59:59'); }
  query += ' ORDER BY o.created_at DESC';

  const orders = db.prepare(query).all(...params);
  res.json(orders);
};

// GET /api/orders/:id
const getOrder = (req, res) => {
  const order = db.prepare(`SELECT o.*, u.name as client_name, u.email as client_email, u.phone as client_phone FROM orders o JOIN users u ON o.user_id = u.id WHERE o.id = ?`).get(req.params.id);
  if (!order) return res.status(404).json({ error: 'Pedido não encontrado.' });
  if (req.user.role !== 'admin' && order.user_id !== req.user.id) return res.status(403).json({ error: 'Acesso negado.' });

  const logs = db.prepare('SELECT l.*, u.name as changed_by_name FROM order_logs l LEFT JOIN users u ON l.changed_by = u.id WHERE l.order_id = ? ORDER BY l.created_at ASC').all(order.id);
  res.json({ ...order, logs });
};

// POST /api/orders
const createOrder = (req, res) => {
  const { user_id, product, observations, delivery_date, price, status } = req.body;
  const targetUserId = req.user.role === 'admin' && user_id ? user_id : req.user.id;
  if (!product) return res.status(400).json({ error: 'Produto é obrigatório.' });

  const orderNumber = generateOrderNumber();
  const result = db.prepare(`INSERT INTO orders (order_number, user_id, product, observations, status, delivery_date, price) VALUES (?, ?, ?, ?, ?, ?, ?)`).run(
    orderNumber, targetUserId, product, observations || null, status || 'pending', delivery_date || null, price || null
  );

  logChange(result.lastInsertRowid, 'created', null, 'pending', req.user.id);
  const order = db.prepare('SELECT o.*, u.name as client_name FROM orders o JOIN users u ON o.user_id = u.id WHERE o.id = ?').get(result.lastInsertRowid);
  res.status(201).json({ message: 'Pedido criado!', order });
};

// PUT /api/orders/:id
const updateOrder = (req, res) => {
  const { status, product, observations, delivery_date, price } = req.body;
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!order) return res.status(404).json({ error: 'Pedido não encontrado.' });
  if (req.user.role !== 'admin' && order.user_id !== req.user.id) return res.status(403).json({ error: 'Acesso negado.' });

  if (status && status !== order.status) logChange(order.id, 'status_changed', order.status, status, req.user.id);
  if (product && product !== order.product) logChange(order.id, 'product_changed', order.product, product, req.user.id);

  db.prepare(`UPDATE orders SET product=COALESCE(?,product), observations=COALESCE(?,observations), status=COALESCE(?,status), delivery_date=COALESCE(?,delivery_date), price=COALESCE(?,price), updated_at=datetime('now') WHERE id=?`).run(
    product||null, observations||null, status||null, delivery_date||null, price||null, order.id
  );

  const updated = db.prepare('SELECT o.*, u.name as client_name FROM orders o JOIN users u ON o.user_id = u.id WHERE o.id = ?').get(order.id);
  res.json({ message: 'Pedido atualizado!', order: updated });
};

// DELETE /api/orders/:id (admin only)
const deleteOrder = (req, res) => {
  const order = db.prepare('SELECT id FROM orders WHERE id = ?').get(req.params.id);
  if (!order) return res.status(404).json({ error: 'Pedido não encontrado.' });
  db.prepare('DELETE FROM order_logs WHERE order_id = ?').run(order.id);
  db.prepare('DELETE FROM orders WHERE id = ?').run(order.id);
  res.json({ message: 'Pedido excluído.' });
};

// POST /api/orders/:id/cancel
const cancelOrder = (req, res) => {
  const order = db.prepare('SELECT * FROM orders WHERE id = ?').get(req.params.id);
  if (!order) return res.status(404).json({ error: 'Pedido não encontrado.' });
  if (req.user.role !== 'admin' && order.user_id !== req.user.id) return res.status(403).json({ error: 'Acesso negado.' });
  if (order.status === 'cancelled') return res.status(400).json({ error: 'Pedido já está cancelado.' });

  db.prepare("UPDATE orders SET status='cancelled', updated_at=datetime('now') WHERE id=?").run(order.id);
  logChange(order.id, 'cancelled', order.status, 'cancelled', req.user.id);
  res.json({ message: 'Pedido cancelado.' });
};

// GET /api/orders/stats (admin only)
const getStats = (req, res) => {
  const total = db.prepare('SELECT COUNT(*) as count FROM orders').get();
  const byStatus = db.prepare("SELECT status, COUNT(*) as count FROM orders GROUP BY status").all();
  const byMonth = db.prepare("SELECT strftime('%Y-%m', created_at) as month, COUNT(*) as count FROM orders GROUP BY month ORDER BY month DESC LIMIT 12").all();
  const recentClients = db.prepare("SELECT DISTINCT u.id, u.name, u.email, u.phone, COUNT(o.id) as total_orders FROM orders o JOIN users u ON o.user_id = u.id GROUP BY u.id ORDER BY total_orders DESC LIMIT 10").all();
  res.json({ total: total.count, byStatus, byMonth, recentClients });
};

module.exports = { getOrders, getOrder, createOrder, updateOrder, deleteOrder, cancelOrder, getStats };
