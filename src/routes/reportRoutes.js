const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

router.get('/dashboard', authenticateToken, requireAdmin, reportController.dashboard);

module.exports = router;
