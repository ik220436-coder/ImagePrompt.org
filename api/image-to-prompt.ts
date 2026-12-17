import type { ServerResponse } from 'http';
import { handleImageToPrompt } from '../lib/promptEngine.js';
import { runPostEndpoint, type VercelLikeRequest } from '../lib/vercelHttp.js';

export default async function handler(req: VercelLikeRequest, res: ServerResponse): Promise<void> {
  await runPostEndpoint(req, res, handleImageToPrompt);
}
