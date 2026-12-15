import type { ServerResponse } from 'http';
import { handleContact } from '../lib/promptEngine';
import { runPostEndpoint, type VercelLikeRequest } from '../lib/vercelHttp';

export default async function handler(req: VercelLikeRequest, res: ServerResponse): Promise<void> {
  await runPostEndpoint(req, res, handleContact);
}
