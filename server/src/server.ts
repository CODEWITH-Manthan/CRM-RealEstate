import { createApp } from './app';
import { connectDatabase, disconnectDatabase } from './config/db';
import { env } from './config/env';
import { logger } from './config/logger';

async function bootstrap() {
  const app = createApp();

  try {
    await connectDatabase();
  } catch (err) {
    logger.warn(
      { err: err instanceof Error ? err.message : 'Unknown error' },
      'MongoDB not reachable at startup — server will run with degraded DB status until MongoDB is available.',
    );
  }

  const server = app.listen(env.PORT, () => {
    logger.info({ port: env.PORT, apiPrefix: env.API_PREFIX, env: env.NODE_ENV }, 'BuildCore API started');
  });

  const shutdown = async (signal: string) => {
    logger.info({ signal }, 'Shutting down BuildCore API');
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on('SIGINT', () => void shutdown('SIGINT'));
  process.on('SIGTERM', () => void shutdown('SIGTERM'));
}

void bootstrap();
