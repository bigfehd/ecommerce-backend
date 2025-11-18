const prisma = require('../db/prismaClient');

async function addToCart(req, res, next) {
  try {
    const userId = req.user.id;
    const { productId, quantity } = req.body;

    if (!productId || !quantity) {
      return res.status(400).json({ success: false, message: "ProductId and quantity are required" });
    }

    const cartItem = await prisma.cartItem.create({
      data: {
        userId,
        productId,
        quantity: Number(quantity),
      },
    });

    res.json({ success: true, data: cartItem });
  } catch (err) {
    next(err);
  }
}

async function removeFromCart(req, res, next) {
  try {
    const userId = req.user.id;
    const { id } = req.params;

    // Delete only if item belongs to the user
    const cartItem = await prisma.cartItem.deleteMany({
      where: { id, userId },
    });

    if (cartItem.count === 0) {
      return res.status(404).json({ success: false, message: "Cart item not found" });
    }

    res.json({ success: true, message: "Cart item removed" });
  } catch (err) {
    next(err);
  }
}

async function listCartItems(req, res, next) {
  try {
    const userId = req.user.id;

    const items = await prisma.cartItem.findMany({
      where: { userId },
      include: { product: true },
    });

    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
}

module.exports = { addToCart, removeFromCart, listCartItems };
