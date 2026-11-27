/**
 * Express application (no network I/O here, so tests can import it directly).
 * server.js is responsible for connecting to MongoDB and listening.
 */
import cookieParser from 'cookie-parser';
import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './config/env.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';
import { verifyOrigin } from './middleware/verifyOrigin.js';
import routes from './routes/index.js';

const app = express();

app.set('trust proxy', env.TRUST_PROXY);

app.use(helmet());
app.use(
  cors({
    // Explicit allow-list. Requests with no Origin (curl, server-to-server) are allowed.
    origin: (origin, cb) => cb(null, !origin || env.clientOrigins.includes(origin)),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
  }),
);

// Uploaded profile photos. The frontend runs on another origin, so images must be embeddable.
app.use(
  '/uploads',
  (_req, res, next) => {
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    next();
  },
  express.static(env.uploadRoot, { index: false, dotfiles: 'deny' }),
);

app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());
app.use(verifyOrigin);

app.use('/api/v1', routes);

app.use(notFound);
app.use(errorHandler);

export default app;
