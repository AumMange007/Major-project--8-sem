import mongoose from 'mongoose';
import { sendSuccess } from '../utils/apiResponse.js';

const DB_STATES = ['disconnected', 'connected', 'connecting', 'disconnecting'];

export function health(_req, res) {
  return sendSuccess(res, {
    message: 'ServeEase API is running',
    data: {
      uptimeSeconds: Math.round(process.uptime()),
      database: DB_STATES[mongoose.connection.readyState] ?? 'unknown',
      timestamp: new Date().toISOString(),
    },
  });
}
