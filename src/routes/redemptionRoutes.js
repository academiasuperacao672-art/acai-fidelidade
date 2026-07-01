const express = require('express');
const router = express.Router();
const redemptionController = require('../controllers/redemptionController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

router.post('/', authenticateToken, redemptionController.resgatarCupom);
router.get('/minhas', authenticateToken, redemptionController.meusResgates);
router.get('/todos', authenticateToken, requireAdmin, redemptionController.listarTodosResgates);

module.exports = router;
