const express = require('express');
const router = express.Router();
const purchaseController = require('../controllers/purchaseController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

router.post('/', authenticateToken, requireAdmin, purchaseController.registrarCompra);
router.get('/minhas', authenticateToken, purchaseController.minhasCompras);
router.get('/usuario/:id', authenticateToken, requireAdmin, purchaseController.comprasPorUsuario);

module.exports = router;
