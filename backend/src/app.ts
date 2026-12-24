import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env';
import { errorHandler, notFound } from './middleware/error';
import { apiRouter } from './routes';

export const app = express();

const allowedOrigins = env.corsOrigin
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins.includes('*') ? true : allowedOrigins,
  }),
);
app.use(helmet());
app.use(express.json({ limit: '1mb' }));
app.disable('x-powered-by');

app.use('/api', apiRouter);
app.get('/', (_req, res) => res.json({ name: 'Srok Khmer Explorer API', status: 'ok', try: '/api/provinces' }));
app.use(notFound);
app.use(errorHandler);