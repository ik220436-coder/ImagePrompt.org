import type { ServerResponse } from 'http';
import { handleHealth } from '../lib/promptEngine.js';
import { sendJson, type VercelLikeRequest } from '../lib/vercelHttp.js';

export default function handler(req: VercelLikeRequest, res: ServerResponse): void {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    sendJson(res, { status: 405, body: { error: 'Method not allowed.' } });
    return;
  }
  sendJson(res, handleHealth());
}
