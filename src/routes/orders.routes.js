// src/routes/orders.routes.js
const express = require('express');
const { authMiddleware, adminOnly } = require('../middlewares/auth.middleware');
const { checkout, listUserOrders, listAllOrders } = require('../controllers/order.controller');
const { getInvoice } = require('../controllers/order.controller');

const router = express.Router();

// user endpoints
router.post('/checkout', authMiddleware, checkout);
router.get('/', authMiddleware, listUserOrders);
router.get('/:id/invoice', authMiddleware, getInvoice);


// admin endpoint
router.get('/all', authMiddleware, adminOnly, listAllOrders);

module.exports = router;
