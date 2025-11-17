// src/app.js
const express = require('express');
const cors = require('cors');
const healthRouter = require('./routes/health.routes');
const productsRouter = require('./routes/products.routes');
const errorMiddleware = require('./middlewares/error.middleware');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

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
