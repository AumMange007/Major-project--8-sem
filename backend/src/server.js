import app from './app.js';
import { connectDB, disconnectDB } from './config/db.js';
import { env } from './config/env.js';
import { User } from './models/User.js';

async function start() {
  try {
    await connectDB();
    await User.init(); // make sure the unique email index exists before accepting traffic
  } catch (error) {
    console.error('Could not connect to MongoDB:', error.message);
    console.error('Check MONGODB_URI, your Atlas user/password, and that your IP is on the Atlas Network Access list.');
    process.exit(1);
  }

  const server = app.listen(env.PORT, () => {
    console.log(`ServeEase API listening on http://localhost:${env.PORT}/api/v1 (${env.NODE_ENV})`);
  });

  const shutdown = (signal) => {
    console.log(`${signal} received, shutting down...`);
    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });
  };
  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start();
