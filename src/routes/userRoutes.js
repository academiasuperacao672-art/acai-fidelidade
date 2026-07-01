const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// Todas as rotas abaixo exigem autenticacao + perfil admin
router.use(authenticateToken, requireAdmin);

router.get('/', userController.listarClientes);
router.get('/:id', userController.buscarCliente);
router.put('/:id', userController.editarCliente);
router.patch('/:id/status', userController.alternarStatusCliente);
router.delete('/:id', userController.excluirCliente);

module.exports = router;
