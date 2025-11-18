const express = require('express');
const { listProducts, createProduct, updateProduct, deleteProduct } = require('../controllers/products.controller');
const { authMiddleware, adminOnly } = require('../middlewares/auth.middleware');

const router = express.Router();

router.get('/', listProducts);

// protect creation: must be logged in and admin
router.post('/', authMiddleware, adminOnly, createProduct);

router.put('/:id', authMiddleware, adminOnly, updateProduct);   // NEW
router.delete('/:id', authMiddleware, adminOnly, deleteProduct);

module.exports = router;

