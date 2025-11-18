// src/controllers/order.controller.js
const prisma = require('../db/prismaClient');
const { generateInvoicePdf } = require('../utils/pdfGenerator');

/**
 * Checkout: create an order from the authenticated user's cart.
 * Flow:
 *  - fetch cart items + product snapshots
 *  - validate inventory
 *  - create Order and OrderItems in a transaction
 *  - decrement product inventory
 *  - clear cart
 *  - generate invoice PDF and persist Invoice row
 */
async function checkout(req, res, next) {
  const userId = req.user.id;

  try {
    // fetch cart with product details
    const cartItems = await prisma.cartItem.findMany({
      where: { userId },
      include: { product: true },
    });

    if (!cartItems.length) {
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    // validate inventory and compute total
    let total = 0;
    for (const item of cartItems) {
      if (!item.product) {
        return res.status(400).json({ success: false, message: `Product ${item.productId} not found` });
      }
      if (item.quantity > item.product.inventory) {
        return res.status(400).json({
          success: false,
          message: `Insufficient inventory for product ${item.product.title}`,
        });
      }
      total += Number(item.product.price) * item.quantity;
    }

    // transactionally create order, orderItems, decrement inventory, clear cart
    const result = await prisma.$transaction(async (tx) => {
      // create order using field name in your schema
      const order = await tx.order.create({
        data: {
          userId,
          totalAmount: total,
        },
      });

      // create order items & decrement inventory
      for (const item of cartItems) {
        await tx.orderItem.create({
          data: {
            orderId: order.id,
            productId: item.productId,
            quantity: item.quantity,
            price: Number(item.product.price),
          },
        });

        await tx.product.update({
          where: { id: item.productId },
          data: { inventory: { decrement: item.quantity } },
        });
      }

      // clear user's cart
      await tx.cartItem.deleteMany({ where: { userId } });

      return order;
    });

    // fetch full order with orderItems and product snapshots to return
    const fullOrder = await prisma.order.findUnique({
      where: { id: result.id },
      include: {
        orderItems: {
          include: { product: true },
        },
        user: { select: { id: true, email: true, name: true } },
        invoice: true,
      },
    });

    // GENERATE INVOICE PDF and create Invoice record
    try {
      const pdfRelativePath = await generateInvoicePdf(fullOrder);
      // create invoice row (if not exists)
      const invoiceRow = await prisma.invoice.create({
        data: {
          orderId: fullOrder.id,
          pdfUrl: pdfRelativePath,
        },
      });
      // attach invoice to returned order object
      fullOrder.invoice = invoiceRow;
    } catch (pdfErr) {
      // log invoice error but don't break the checkout success
      console.error('Failed to generate invoice PDF:', pdfErr);
    }

    res.status(201).json({ success: true, data: fullOrder });
  } catch (err) {
    next(err);
  }
}

/**
 * List orders for the authenticated user
 */
async function listUserOrders(req, res, next) {
  try {
    const userId = req.user.id;
    const orders = await prisma.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        orderItems: { include: { product: true } },
        invoice: true,
      },
    });
    res.json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
}

/**
 * Admin: list all orders
 */
async function listAllOrders(req, res, next) {
  try {
    const orders = await prisma.order.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        user: { select: { id: true, email: true, name: true } },
        orderItems: { include: { product: true } },
        invoice: true,
      },
    });
    res.json({ success: true, data: orders });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  checkout,
  listUserOrders,
  listAllOrders,
};
