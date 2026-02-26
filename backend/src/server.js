import app from './app.js';
import { initializeDatabase, closeDatabase } from './services/database.js';
import * as logger from './utils/logger.js';

const PORT = process.env.PORT || 5000;

// Graceful shutdown
function gracefulShutdown() {
  logger.info('Shutting down gracefully...');
  server.close(async () => {
    await closeDatabase();
    logger.info('Server closed');
    process.exit(0);
  });
}

process.on('SIGTERM', gracefulShutdown);
process.on('SIGINT', gracefulShutdown);

// Start server
async function start() {
  try {
    // Initialize database
    logger.info('Initializing database...');
    await initializeDatabase();

    // Start HTTP server
    const server = app.listen(PORT, () => {
      logger.info(`✅ Server running at http://localhost:${PORT}`);
      logger.info(`📋 Environment: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`🗄️  Database: ${process.env.DATABASE_URL || './innovat-epam.db'}`);
    });

    // Export server for graceful shutdown
    global.server = server;
  } catch (error) {
    logger.error('Failed to start server', error);
    process.exit(1);
  }
}

start();
