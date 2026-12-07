import mongoose from 'mongoose';
import AppError from '../utils/AppError.js';

export default function errorHandler(error, _request, response, _next) {
  let normalized = error;

  if (error?.code === 11000) {
    const field = Object.keys(error.keyPattern || {})[0];
    normalized = new AppError(409, `${field || 'Value'} already exists`);
  } else if (error instanceof mongoose.Error.CastError) {
    normalized = new AppError(400, 'Invalid identifier');
  } else if (error instanceof mongoose.Error.ValidationError) {
    normalized = new AppError(400, 'Database validation failed', Object.values(error.errors).map(({ path, message }) => ({ path, message })));
  } else if (error?.type === 'entity.too.large') {
    normalized = new AppError(413, 'Request body is too large');
  }

  const statusCode = normalized.statusCode || 500;
  const payload = { error: statusCode >= 500 ? 'Internal server error' : normalized.message };
  if (normalized.details && statusCode < 500) payload.details = normalized.details;
  if (statusCode >= 500) console.error(error);
  response.status(statusCode).json(payload);
}