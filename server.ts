import 'dotenv/config';
import path from 'node:path';
import express from 'express';
import {createServer as createViteServer} from 'vite';
import {SAMPLES} from './src/data/samples';
import {AGENT_TOOL_DECLARATIONS} from './src/server/agentTools';
import {handleChatRequest} from './src/server/chatHandler';
import {checkRateLimit, verifyApiOrigin} from './src/server/security';
import {getStorageStatus} from './src/server/store';
import {handleSubmissionRequest} from './src/server/submissionHandler';

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

function extractClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || 'unknown';
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({limit: '32kb'}));

  app.use(
    (
      err: unknown,
      _req: express.Request,
      res: express.Response,
      next: express.NextFunction
    ) => {
      if (err && typeof err === 'object' && 'type' in err) {
        const type = String((err as {type?: unknown}).type);
        if (type === 'entity.too.large') {
          return res.status(413).json({
            ok: false,
            code: 'INVALID_INPUT',
            message: 'Request payload is too large.',
          });
        }
        if (type === 'entity.parse.failed') {
          return res.status(400).json({
            ok: false,
            code: 'INVALID_INPUT',
            message: 'Invalid JSON request body.',
          });
        }
      }
      return next(err);
    }
  );

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.get('/api/health', (_req, res) => {
    const hasKey =
      Boolean(process.env.GEMINI_API_KEY) &&
      process.env.GEMINI_API_KEY !== 'MY_GEMINI_API_KEY';
    const storage = getStorageStatus();
    res.json({
      ok: true,
      liveAiConfigured: hasKey,
      model: 'gemini-4-hydrogen',
      toolsCount: AGENT_TOOL_DECLARATIONS.length,
      categoriesCount: SAMPLES.length,
      storageBackend: storage.backend,
      webhookConfigured: storage.webhookConfigured,
    });
  });

  const guardApiMutation = (
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ) => {
    const originCheck = verifyApiOrigin(req.headers);
    if (!originCheck.allowed) {
      return res.status(403).json({
        ok: false,
        code: 'ORIGIN_FORBIDDEN',
        message: originCheck.reason || 'Request origin not allowed.',
      });
    }
    return next();
  };

  app.post('/api/chat', guardApiMutation, async (req, res) => {
    const result = await handleChatRequest(req.body, extractClientIp(req));
    if (result.headers) {
      for (const [k, v] of Object.entries(result.headers)) {
        res.setHeader(k, v);
      }
    }
    res.status(result.status).json(result.body);
  });

  const handleSubmit = async (req: express.Request, res: express.Response, forcedType?: string) => {
    const rate = checkRateLimit('submit', extractClientIp(req));
    if (!rate.allowed) {
      res.setHeader('Retry-After', String(rate.retryAfterSeconds));
      return res.status(429).json({
        ok: false,
        code: 'RATE_LIMITED',
        message: 'Too many submissions in a short window. Please wait a moment.',
        retryAfterSeconds: rate.retryAfterSeconds,
      });
    }
    const payload =
      forcedType && req.body && typeof req.body === 'object' && !Array.isArray(req.body)
        ? {...(req.body as Record<string, unknown>), type: forcedType}
        : req.body;
    const result = await handleSubmissionRequest(payload);
    return res.status(result.status).json(result.body);
  };

  app.post('/api/submissions', guardApiMutation, (req, res) => void handleSubmit(req, res));
  app.post('/api/bookings', guardApiMutation, (req, res) => void handleSubmit(req, res, 'booking'));
  app.post('/api/quotes', guardApiMutation, (req, res) => void handleSubmit(req, res, 'quote'));
  app.post('/api/inquiries', guardApiMutation, (req, res) => void handleSubmit(req, res, 'inquiry'));
  app.post('/api/handoffs', guardApiMutation, (req, res) => void handleSubmit(req, res, 'handoff'));

  app.use('/api', (_req, res) => {
    res.status(404).json({ok: false, message: 'API route not found.'});
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: {middlewareMode: true},
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
