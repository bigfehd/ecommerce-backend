// src/controllers/products.controller.js
const prisma = require('../db/prismaClient');

/**
 * List products (GET /api/products)
 */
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

/**
 * Create product (POST /api/products)
 */
async function createProduct(req, res, next) {
  try {
    const { name, description, price, stock } = req.body;

    if (!name || price == null) {
      return res.status(400).json({
        success: false,
        message: 'Name and price are required',
      });
    }

    const product = await prisma.product.create({
      data: {
        title: name,
        description: description || null,
        price: Number(price),
        inventory: Number(stock) || 0,
      },
    });

    return res.json({ success: true, data: product });
  } catch (error) {
    next(error);
  }
}



async function updateProduct(req, res, next) {
  try {
    const { id } = req.params;
    const { name, description, price, stock } = req.body;

    const product = await prisma.product.update({
      where: { id },
      data: {
        title: name,
        description: description || null,
        price: price != null ? Number(price) : undefined,
        inventory: stock != null ? Number(stock) : undefined,
      },
    });

    res.json({ success: true, data: product });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    next(err);
  }
}

async function deleteProduct(req, res, next) {
  try {
    const { id } = req.params;

    await prisma.product.delete({
      where: { id },
    });

    res.json({ success: true, message: 'Product deleted successfully' });
  } catch (err) {
    if (err.code === 'P2025') {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }
    next(err);
  }
}

module.exports = {
  listProducts,
  createProduct,
  updateProduct,
  deleteProduct,
};

