// =============================================================
// src/controllers/pedidosController.js
// =============================================================
// RESPONSABILIDADE: CRUD completo de pedidos
// =============================================================

const { db } = require('../config/database');

// Helper: registra uma ação no log
function registrarLog(usuarioId, acao, entidade, entidadeId, detalhes) {
  db.prepare(`
    INSERT INTO logs (usuario_id, acao, entidade, entidade_id, detalhes)
    VALUES (?, ?, ?, ?, ?)
  `).run(usuarioId, acao, entidade, entidadeId, JSON.stringify(detalhes));
}

// --- LISTAR pedidos ---
// Admin vê todos. Cliente vê só os seus.
function listarPedidos(req, res) {
  const { status, data_inicio, data_fim, cliente_id } = req.query;
  
  let query = `
    SELECT 
      p.*,
      u.nome as cliente_nome,
      u.email as cliente_email,
      u.telefone as cliente_telefone
    FROM pedidos p
    JOIN usuarios u ON p.cliente_id = u.id
    WHERE 1=1
  `;
  const params = [];

  // Se for cliente, só vê os próprios pedidos
  if (req.usuario.role !== 'admin') {
    query += ' AND p.cliente_id = ?';
    params.push(req.usuario.id);
  } else if (cliente_id) {
    // Admin pode filtrar por cliente específico
    query += ' AND p.cliente_id = ?';
    params.push(cliente_id);
  }

  // Filtro por status
  if (status) {
    query += ' AND p.status = ?';
    params.push(status);
  }

  // Filtros de data
  if (data_inicio) {
    query += ' AND DATE(p.criado_em) >= ?';
    params.push(data_inicio);
  }
  if (data_fim) {
    query += ' AND DATE(p.criado_em) <= ?';
    params.push(data_fim);
  }

  query += ' ORDER BY p.criado_em DESC';

  const pedidos = db.prepare(query).all(...params);
  res.json({ pedidos });
}

// --- BUSCAR um pedido por ID ---
function buscarPedido(req, res) {
  const { id } = req.params;

  const pedido = db.prepare(`
    SELECT p.*, u.nome as cliente_nome, u.email as cliente_email, u.telefone as cliente_telefone
    FROM pedidos p
    JOIN usuarios u ON p.cliente_id = u.id
    WHERE p.id = ?
  `).get(id);

  if (!pedido) {
    return res.status(404).json({ erro: 'Pedido não encontrado.' });
  }

  // Cliente só pode ver o próprio pedido
  if (req.usuario.role !== 'admin' && pedido.cliente_id !== req.usuario.id) {
    return res.status(403).json({ erro: 'Acesso negado.' });
  }

  res.json({ pedido });
}

// --- CRIAR pedido ---
function criarPedido(req, res) {
  const { produto, descricao, observacoes, data_entrega, valor, cliente_id } = req.body;

  if (!produto) {
    return res.status(400).json({ erro: 'O produto é obrigatório.' });
  }

  // Define o dono do pedido:
  // - Admin pode criar para qualquer cliente (informando cliente_id)
  // - Cliente cria para si mesmo
  const donoId = req.usuario.role === 'admin' && cliente_id 
    ? cliente_id 
    : req.usuario.id;

  const resultado = db.prepare(`
    INSERT INTO pedidos (cliente_id, produto, descricao, observacoes, data_entrega, valor)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(donoId, produto, descricao || null, observacoes || null, data_entrega || null, valor || null);

  registrarLog(req.usuario.id, 'pedido_criado', 'pedido', resultado.lastInsertRowid, { produto });

  const novoPedido = db.prepare('SELECT * FROM pedidos WHERE id = ?').get(resultado.lastInsertRowid);
  
  res.status(201).json({ mensagem: 'Pedido criado com sucesso!', pedido: novoPedido });
}

// --- ATUALIZAR pedido ---
function atualizarPedido(req, res) {
  const { id } = req.params;
  const { produto, descricao, observacoes, status, data_entrega, valor } = req.body;

  const pedidoExistente = db.prepare('SELECT * FROM pedidos WHERE id = ?').get(id);
  if (!pedidoExistente) {
    return res.status(404).json({ erro: 'Pedido não encontrado.' });
  }

  // Somente admin pode atualizar pedidos livremente
  if (req.usuario.role !== 'admin' && pedidoExistente.cliente_id !== req.usuario.id) {
    return res.status(403).json({ erro: 'Acesso negado.' });
  }

  // Valida status
  const statusValidos = ['pendente', 'em_producao', 'finalizado', 'entregue', 'cancelado'];
  if (status && !statusValidos.includes(status)) {
    return res.status(400).json({ erro: 'Status inválido.' });
  }

  db.prepare(`
    UPDATE pedidos SET
      produto = COALESCE(?, produto),
      descricao = COALESCE(?, descricao),
      observacoes = COALESCE(?, observacoes),
      status = COALESCE(?, status),
      data_entrega = COALESCE(?, data_entrega),
      valor = COALESCE(?, valor),
      atualizado_em = datetime('now', 'localtime')
    WHERE id = ?
  `).run(produto, descricao, observacoes, status, data_entrega, valor, id);

  registrarLog(req.usuario.id, 'pedido_atualizado', 'pedido', id, { status, produto });

  const pedidoAtualizado = db.prepare(`
    SELECT p.*, u.nome as cliente_nome, u.email as cliente_email
    FROM pedidos p JOIN usuarios u ON p.cliente_id = u.id
    WHERE p.id = ?
  `).get(id);

  res.json({ mensagem: 'Pedido atualizado!', pedido: pedidoAtualizado });
}

// --- CANCELAR pedido ---
// Rota especial: marca como cancelado após confirmação do cliente
function cancelarPedido(req, res) {
  const { id } = req.params;
  const { confirmado } = req.body;

  if (!confirmado) {
    return res.status(400).json({ erro: 'Confirmação necessária.' });
  }

  const pedido = db.prepare('SELECT * FROM pedidos WHERE id = ?').get(id);
  if (!pedido) {
    return res.status(404).json({ erro: 'Pedido não encontrado.' });
  }

  if (req.usuario.role !== 'admin' && pedido.cliente_id !== req.usuario.id) {
    return res.status(403).json({ erro: 'Acesso negado.' });
  }

  db.prepare(`
    UPDATE pedidos SET status = 'cancelado', atualizado_em = datetime('now', 'localtime') WHERE id = ?
  `).run(id);

  registrarLog(req.usuario.id, 'pedido_cancelado', 'pedido', id, {});

  res.json({ mensagem: 'Pedido cancelado com sucesso.' });
}

// --- EXCLUIR pedido (somente admin) ---
function excluirPedido(req, res) {
  const { id } = req.params;

  const pedido = db.prepare('SELECT id FROM pedidos WHERE id = ?').get(id);
  if (!pedido) {
    return res.status(404).json({ erro: 'Pedido não encontrado.' });
  }

  db.prepare('DELETE FROM pedidos WHERE id = ?').run(id);
  registrarLog(req.usuario.id, 'pedido_excluido', 'pedido', id, {});

  res.json({ mensagem: 'Pedido excluído com sucesso.' });
}

// --- ESTATÍSTICAS para o dashboard (somente admin) ---
function estatisticas(req, res) {
  const totalPedidos = db.prepare('SELECT COUNT(*) as total FROM pedidos').get().total;
  
  const porStatus = db.prepare(`
    SELECT status, COUNT(*) as quantidade FROM pedidos GROUP BY status
  `).all();

  const porMes = db.prepare(`
    SELECT 
      strftime('%Y-%m', criado_em) as mes,
      COUNT(*) as quantidade
    FROM pedidos
    WHERE criado_em >= date('now', '-6 months')
    GROUP BY mes
    ORDER BY mes
  `).all();

  const totalClientes = db.prepare("SELECT COUNT(*) as total FROM usuarios WHERE role = 'cliente'").get().total;

  res.json({ totalPedidos, porStatus, porMes, totalClientes });
}

module.exports = { listarPedidos, buscarPedido, criarPedido, atualizarPedido, cancelarPedido, excluirPedido, estatisticas };
