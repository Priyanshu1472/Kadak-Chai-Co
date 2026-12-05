import app from './app.js';
import { env } from './config/env.js';
import { prisma } from './lib/prisma.js';

const server = app.listen(env.PORT, () => {
  console.log(`Kadak Chai API running on http://localhost:${env.PORT}`);
});

// Close the HTTP server and database connections cleanly on Ctrl+C / stop.
async function shutdown(signal) {
  console.log(`${signal} received, shutting down...`);
  server.close();
  await prisma.$disconnect();
  process.exit(0);
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
