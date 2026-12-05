// Central error handling. Every error ends up here and is turned into a
// consistent JSON response: { error: { code, message, details? } }.
// Internal details (stack traces, SQL, connection strings) are never sent to clients.
import { Prisma } from '@prisma/client';
import { AppError } from '../utils/AppError.js';

export function notFound(req, res) {
  res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Not found' } });
}

function toAppError(err) {
  if (err instanceof AppError) return err;

  // Malformed JSON body (thrown by express.json()).
  if (err.type === 'entity.parse.failed') {
    return new AppError(400, 'Request body must be valid JSON.', { code: 'INVALID_JSON' });
  }
  if (err.type === 'entity.too.large') {
    return new AppError(413, 'Request body is too large.', { code: 'PAYLOAD_TOO_LARGE' });
  }

  // Database unreachable / not started / wrong credentials.
  if (err instanceof Prisma.PrismaClientInitializationError) {
    return new AppError(503, 'The service is temporarily unavailable. Please try again shortly.', { code: 'DATABASE_UNAVAILABLE' });
  }
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') return new AppError(409, 'This entry already exists.', { code: 'CONFLICT' });
    return new AppError(503, 'The service is temporarily unavailable. Please try again shortly.', { code: 'DATABASE_ERROR' });
  }

  return new AppError(500, 'Something went wrong on our side. Please try again.', { code: 'INTERNAL_ERROR' });
}

// Express recognises error handlers by their 4 arguments.
// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  const appError = toAppError(err);

  if (appError.statusCode >= 500) {
    // Log the real error on the server only.
    console.error(`[${req.method} ${req.originalUrl}]`, err);
  }

  const body = { error: { code: appError.code, message: appError.message } };
  if (appError.details) body.error.details = appError.details;
  res.status(appError.statusCode).json(body);
}
