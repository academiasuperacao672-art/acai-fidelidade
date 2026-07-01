const express = require('express');
const router = express.Router();
const couponController = require('../controllers/couponController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

router.get('/', authenticateToken, couponController.listarCupons);
router.get('/todos', authenticateToken, requireAdmin, couponController.listarTodosCupons);
router.post('/', authenticateToken, requireAdmin, couponController.criarCupom);
router.put('/:id', authenticateToken, requireAdmin, couponController.editarCupom);
router.delete('/:id', authenticateToken, requireAdmin, couponController.excluirCupom);

module.exports = router;
