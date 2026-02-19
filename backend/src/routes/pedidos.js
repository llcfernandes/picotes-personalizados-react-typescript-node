// src/routes/pedidos.js
const express = require('express');
const router = express.Router();
const { listarPedidos, buscarPedido, criarPedido, atualizarPedido, cancelarPedido, excluirPedido, estatisticas } = require('../controllers/pedidosController');
const { autenticar, apenasAdmin } = require('../middleware/auth');

// Todas as rotas de pedidos exigem autenticação
router.use(autenticar);

router.get('/estatisticas', apenasAdmin, estatisticas);
router.get('/', listarPedidos);
router.get('/:id', buscarPedido);
router.post('/', criarPedido);
router.put('/:id', atualizarPedido);
router.patch('/:id/cancelar', cancelarPedido);
router.delete('/:id', apenasAdmin, excluirPedido);

module.exports = router;
