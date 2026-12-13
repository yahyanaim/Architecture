import { Request, Response, NextFunction } from 'express';
import { AppError } from '../../domain/exceptions/AppError';
import { ValidationException } from '../../domain/exceptions/ValidationException';
import { QueueBackpressureError } from '../../domain/interfaces/IJobQueue';
import { CircuitOpenError } from '../../infrastructure/resilience/CircuitBreaker';
import { StatusCodes } from 'http-status-codes';
import { reportError, logger } from '../../infrastructure/observability';
import { NODE_ENV } from '../../config/index';

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  const traceId = (_req as any).traceId || (_req as any).requestId;

  if (err instanceof ValidationException) {
    logger.warn('[http] validation error', { message: err.message, traceId });
    res.status(err.statusCode).json({
      error: 'Validation Error',
      message: err.message,
      details: err.errors,
    });
    return;
  }

  if (err instanceof QueueBackpressureError) {
    res.setHeader('Retry-After', String(err.retryAfterSec));
    logger.warn('[http] queue backpressure', { status: err.statusCode, message: err.message, traceId });
    res.status(err.statusCode).json({
      error: err.name,
      message: err.message,
      retryAfterSec: err.retryAfterSec,
    });
    return;
  }

  if (err instanceof CircuitOpenError) {
    const retryAfterSec = Math.max(1, Math.ceil(err.retryAfterMs / 1000));
    res.setHeader('Retry-After', String(retryAfterSec));
    logger.warn('[http] circuit breaker open', { circuit: err.circuitName, retryAfterSec, traceId });
    res.status(StatusCodes.SERVICE_UNAVAILABLE).json({
      error: 'Service Unavailable',
      code: err.code,
      message: 'Upstream dependency temporarily unavailable; please retry shortly.',
      retryAfterSec,
      traceId,
    });
    return;
  }

  if (err instanceof AppError) {
    // Operational (4xx) errors are expected client faults — structured log (PII-redacted), not paged.
    logger.warn('[http] operational error', { name: err.name, status: err.statusCode, message: err.message, traceId });
    res.status(err.statusCode).json({
      error: err.name,
      message: err.message,
    });
    return;
  }

  // Unexpected 5xx: structured report (PII-redacted JSON log + Sentry/webhook)
  reportError(err, {
    url: _req.url,
    method: _req.method,
    requestId: (_req as any).requestId,
    traceId,
  });
  res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
    error: 'Internal Server Error',
    message: NODE_ENV === 'development' ? err.message : 'Something went wrong',
    traceId,
  });
};
