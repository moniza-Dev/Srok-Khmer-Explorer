import { app } from './app';
import { closePool, initPool } from './config/db';
import { env } from './config/env';

async function main(): Promise<void> {
  await initPool();

  const server = app.listen(env.port, () => {
    console.log(`[api] Srok Khmer Explorer API listening on http://localhost:${env.port}`);
  });

  const shutdown = (signal: string) => {
    console.log(`[api] ${signal} received, shutting down`);
    server.close(() => {
      void closePool().finally(() => process.exit(0));
    });
  };

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

main().catch((error) => {
  console.error('[api] Failed to start. Is Oracle running and is DB_CONNECT_STRING correct?');
  console.error(error);
  process.exit(1);
});
