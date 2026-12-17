import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import {
  handleContact,
  handleCustomizePrompt,
  handleFeedback,
  handleFetchImageUrl,
  handleHealth,
  handleImageToPrompt,
  handleTextToPrompt,
} from './lib/promptEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '25mb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    const out = handleHealth();
    res.status(out.status).json(out.body);
  });

  app.post('/api/image-to-prompt', async (req: Request, res: Response) => {
    const out = await handleImageToPrompt(req.body ?? {});
    res.status(out.status).json(out.body);
  });

  app.post('/api/text-to-prompt', async (req: Request, res: Response) => {
    const out = await handleTextToPrompt(req.body ?? {});
    res.status(out.status).json(out.body);
  });

  app.post('/api/customize-prompt', async (req: Request, res: Response) => {
    const out = await handleCustomizePrompt(req.body ?? {});
    res.status(out.status).json(out.body);
  });

  app.post('/api/fetch-image-url', async (req: Request, res: Response) => {
    const out = await handleFetchImageUrl(req.body ?? {});
    res.status(out.status).json(out.body);
  });

  app.post('/api/feedback', (req: Request, res: Response) => {
    const out = handleFeedback(req.body ?? {});
    res.status(out.status).json(out.body);
  });

  app.post('/api/contact', (req: Request, res: Response) => {
    const out = handleContact(req.body ?? {});
    res.status(out.status).json(out.body);
  });

  app.all('/api/*', (_req: Request, res: Response) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`ImagePrompt.org server listening on http://localhost:${PORT}`);
  });
}

startServer();
