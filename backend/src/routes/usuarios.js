// src/routes/usuarios.js
const express = require('express');
const router = express.Router();
const { listarUsuarios, buscarUsuario, atualizarUsuario, criarAdmin } = require('../controllers/usuariosController');
const { autenticar, apenasAdmin } = require('../middleware/auth');

router.use(autenticar, apenasAdmin);

router.get('/', listarUsuarios);
router.get('/:id', buscarUsuario);
router.put('/:id', atualizarUsuario);
router.post('/admin', criarAdmin);

module.exports = router;
