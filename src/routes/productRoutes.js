const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// Listagem publica (autenticada) para qualquer usuario logado
router.get('/', authenticateToken, productController.listarProdutos);

// Criacao/edicao/exclusao somente ADM
router.post('/', authenticateToken, requireAdmin, productController.criarProduto);
router.put('/:id', authenticateToken, requireAdmin, productController.editarProduto);
router.delete('/:id', authenticateToken, requireAdmin, productController.excluirProduto);

module.exports = router;
