import app from './app.js';
import { connectDB } from './config/db.js';
import { assertEnv, env } from './utils/config.js';

assertEnv();
await connectDB();

const server = app.listen(env.port, () => {
  console.info(`API listening on port ${env.port}`);
});

async function shutdown(signal) {
  console.info(`${signal} received; shutting down`);
  server.close(async () => {
    const mongoose = await import('mongoose');
    await mongoose.default.disconnect();
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));