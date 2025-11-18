// src/app.js
const express = require('express');
const cors = require('cors');
const authRouter = require('./routes/auth.routes');
const healthRouter = require('./routes/health.routes');
const productsRouter = require('./routes/products.routes');
const errorMiddleware = require('./middlewares/error.middleware');
const cartRoutes = require('./routes/cart.routes');
const ordersRouter = require('./routes/orders.routes');


const app = express();
const path = require('path');
app.use('/invoices', express.static(path.join(process.cwd(), 'invoices')));


app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/auth', authRouter);
app.use('/api/products', productsRouter);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', ordersRouter);


// routes
app.use('/health', healthRouter);
app.use('/api/products', productsRouter);

// fallback 404
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Not Found' });
});

// error handler
app.use(errorMiddleware);

module.exports = app;
