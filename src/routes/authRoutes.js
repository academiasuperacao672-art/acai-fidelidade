const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');

router.post('/registrar', authController.registrar);
router.post('/login', authController.login);
router.get('/perfil', authenticateToken, authController.perfil);

module.exports = router;
