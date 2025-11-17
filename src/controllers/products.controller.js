// src/controllers/products.controller.js
const prisma = require('../db/prismaClient');

async function listProducts(req, res, next) {
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, data: products });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  listProducts,
};
