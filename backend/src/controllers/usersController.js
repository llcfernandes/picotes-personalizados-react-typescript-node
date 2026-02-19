/**
 * CONTROLLER DE USUÁRIOS (Admin only)
 */
const db = require('../database/connection');

const getUsers = (req, res) => {
  const users = db.prepare('SELECT id, name, email, phone, role, created_at FROM users ORDER BY created_at DESC').all();
  res.json(users);
};

const getUser = (req, res) => {
  const user = db.prepare('SELECT id, name, email, phone, role, created_at FROM users WHERE id = ?').get(req.params.id);
  if (!user) return res.status(404).json({ error: 'Usuário não encontrado.' });
  const orders = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC').all(user.id);
  res.json({ ...user, orders });
};

const updateUser = (req, res) => {
  const { name, phone, role } = req.body;
  db.prepare("UPDATE users SET name=COALESCE(?,name), phone=COALESCE(?,phone), role=COALESCE(?,role), updated_at=datetime('now') WHERE id=?").run(name||null, phone||null, role||null, req.params.id);
  res.json({ message: 'Usuário atualizado.' });
};

module.exports = { getUsers, getUser, updateUser };
