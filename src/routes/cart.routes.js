const express = require('express');
const { authMiddleware } = require('../middlewares/auth.middleware');
const { addToCart, removeFromCart, listCartItems } = require('../controllers/cart.controller');

const router = express.Router();

router.get('/', authMiddleware, listCartItems);
router.post('/', authMiddleware, addToCart);
router.delete('/:id', authMiddleware, removeFromCart);

module.exports = router;

console.log(addToCart, removeFromCart, listCartItems);
