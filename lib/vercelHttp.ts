import type { IncomingMessage, ServerResponse } from 'http';
import type { HandlerResult } from './promptEngine.js';

export interface VercelLikeRequest extends IncomingMessage {
  body?: unknown;
}

export function sendJson(res: ServerResponse, result: HandlerResult): void {
  res.statusCode = result.status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(result.body));
}

export async function readJsonBody(req: VercelLikeRequest): Promise<Record<string, unknown>> {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    return req.body as Record<string, unknown>;
  }
  if (typeof req.body === 'string') {
    return JSON.parse(req.body || '{}') as Record<string, unknown>;
  }
  if (Buffer.isBuffer(req.body)) {
    return JSON.parse(req.body.toString('utf8') || '{}') as Record<string, unknown>;
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  const maxBytes = 25 * 1024 * 1024;

  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk));
    totalBytes += buf.byteLength;
    if (totalBytes > maxBytes) {
      throw Object.assign(new Error('Request payload too large.'), { statusCode: 413 });
    }
    chunks.push(buf);
  }

  const raw = Buffer.concat(chunks).toString('utf8').trim();
  if (!raw) return {};
  return JSON.parse(raw) as Record<string, unknown>;
}

export async function runPostEndpoint(
  req: VercelLikeRequest,
  res: ServerResponse,
  handler: (body: Record<string, unknown>) => Promise<HandlerResult> | HandlerResult
): Promise<void> {
  if (req.method === 'OPTIONS') {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== 'POST') {
    sendJson(res, { status: 405, body: { error: 'Method not allowed. Use POST.' } });
    return;
  }

  try {
    const body = await readJsonBody(req);
    const result = await handler(body);
    sendJson(res, result);
  } catch (err) {
    const status = Number((err as { statusCode?: number })?.statusCode || 400);
    const message =
      status === 413
        ? 'Image is too large. Please upload a smaller image.'
        : 'Invalid JSON request body.';
    sendJson(res, { status, body: { error: message } });
  }
}
