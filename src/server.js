// src/server.js
const app = require('./app');
const { port } = require('./config');
const prisma = require('./db/prismaClient');

async function start() {
  try {
    // quick DB check
    await prisma.$connect();
    console.log(' Prisma connected to database');

    app.listen(port, () => {
      console.log(` Server running on http://localhost:${port}`);
    });
  } catch (err) {
    console.error('Failed to start server:', err);
    process.exit(1);
  }
}

start();

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.info('SIGTERM received — closing');
  await prisma.$disconnect();
  process.exit(0);
});
