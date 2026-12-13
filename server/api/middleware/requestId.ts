import { Request, Response, NextFunction } from 'express';
import crypto from 'crypto';
import { runWithTraceContext } from '../../infrastructure/observability';
import { parseTraceparent, formatTraceparent, generateTraceId, generateSpanId, normalizeHexTraceId } from '../../infrastructure/telemetry';

declare global {
  namespace Express {
    interface Request {
      requestId: string;
      traceId: string;
      spanId?: string;
    }
  }
}

export const requestId = (req: Request, res: Response, next: NextFunction): void => {
  const parsedW3c = parseTraceparent(req.headers['traceparent'] as string | undefined);
  const incomingReqId = req.headers['x-request-id'] as string | undefined;
  const incomingTraceId = req.headers['x-trace-id'] as string | undefined;

  const id = incomingReqId || crypto.randomUUID();
  const traceId = parsedW3c?.traceId || (incomingTraceId ? incomingTraceId : incomingReqId ? incomingReqId : generateTraceId());
  const spanId = generateSpanId();

  req.requestId = id;
  req.traceId = traceId;
  req.spanId = spanId;

  res.setHeader('x-request-id', id);
  res.setHeader('x-trace-id', traceId);
  res.setHeader('traceparent', formatTraceparent(normalizeHexTraceId(traceId), spanId, parsedW3c?.sampled ?? true));

  runWithTraceContext({ traceId, requestId: id, spanId, parentSpanId: parsedW3c?.parentSpanId }, () => {
    next();
  });
};
