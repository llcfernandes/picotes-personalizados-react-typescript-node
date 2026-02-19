const express = require('express');
const router = express.Router();
const { getUsers, getUser, updateUser } = require('../controllers/usersController');
const { authenticate, requireAdmin } = require('../middleware/auth');

router.use(authenticate, requireAdmin); // Só admin acessa

router.get('/', getUsers);
router.get('/:id', getUser);
router.put('/:id', updateUser);

module.exports = router;
