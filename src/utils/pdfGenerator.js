// src/utils/pdfGenerator.js
const fs = require('fs');
const path = require('path');
const PDFDocument = require('pdfkit');
const { v4: uuidv4 } = require('uuid');

const INVOICES_DIR = path.resolve(process.cwd(), 'invoices');

function ensureInvoicesDir() {
  if (!fs.existsSync(INVOICES_DIR)) {
    fs.mkdirSync(INVOICES_DIR, { recursive: true });
  }
}

/**
 * generateInvoicePdf(order)
 * - order: object that includes order info, orderItems (with product), user
 * Returns: relative path to saved PDF file (e.g. "invoices/invoice-<uuid>.pdf")
 */
async function generateInvoicePdf(order) {
  ensureInvoicesDir();

  const invoiceId = uuidv4();
  const fileName = `invoice-${invoiceId}.pdf`;
  const filePath = path.join(INVOICES_DIR, fileName);
  const relativePath = path.join('invoices', fileName);

  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });

      const stream = fs.createWriteStream(filePath);
      doc.pipe(stream);

      // Header
      doc.fontSize(20).text('Invoice', { align: 'left' });
      doc.moveDown(0.5);

      // Order meta
      doc.fontSize(10).text(`Invoice ID: ${invoiceId}`);
      doc.text(`Order ID: ${order.id}`);
      doc.text(`Date: ${new Date(order.createdAt).toLocaleString()}`);
      doc.text(`Customer: ${order.user?.email || 'Unknown'}`);
      doc.moveDown();

      // Table header
      doc.fontSize(12).text('Items:', { underline: true });
      doc.moveDown(0.3);

      // Table columns
      const tableTop = doc.y;
      doc.fontSize(10);
      doc.text('Title', 50, tableTop);
      doc.text('Qty', 320, tableTop);
      doc.text('Price', 370, tableTop, { width: 90, align: 'right' });
      doc.text('Total', 460, tableTop, { width: 90, align: 'right' });
      doc.moveDown(0.5);

      // Items
      let position = doc.y;
      order.orderItems.forEach((item) => {
        const title = item.product?.title || 'Unknown product';
        const qty = item.quantity;
        const price = Number(item.price).toFixed(2);
        const lineTotal = (Number(item.price) * Number(item.quantity)).toFixed(2);

        doc.text(title, 50, position);
        doc.text(String(qty), 320, position);
        doc.text(price, 370, position, { width: 90, align: 'right' });
        doc.text(lineTotal, 460, position, { width: 90, align: 'right' });

        position = position + 18;
        if (position > 720) {
          doc.addPage();
          position = 50;
        }
      });

      doc.moveDown(2);

      // Totals
      doc.fontSize(12).text(`Total Amount: ${Number(order.totalAmount).toFixed(2)}`, { align: 'right' });

      // Footer
      doc.moveDown(2);
      doc.fontSize(9).text('Thank you for your purchase!', { align: 'center' });

      doc.end();

      stream.on('finish', () => resolve(relativePath));
      stream.on('error', (err) => reject(err));
    } catch (err) {
      reject(err);
    }
  });
}

module.exports = { generateInvoicePdf };
