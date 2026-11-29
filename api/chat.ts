import type {IncomingMessage, ServerResponse} from 'node:http';
import {handleChatRequest} from '../src/server/chatHandler';
import {verifyApiOrigin} from '../src/server/security';
import {logServerError} from '../src/server/store';

interface VercelRequest extends IncomingMessage {
  body?: unknown;
}

interface VercelResponse extends ServerResponse {
  status: (code: number) => VercelResponse;
  json: (data: unknown) => void;
}

async function readJsonBody(req: VercelRequest): Promise<unknown> {
  if (req.body !== undefined) {
    if (Buffer.isBuffer(req.body)) {
      const raw = req.body.toString('utf8');
      return raw ? JSON.parse(raw) : {};
    }
    if (typeof req.body === 'string') {
      return req.body ? JSON.parse(req.body) : {};
    }
    return req.body;
  }

  return await new Promise((resolve, reject) => {
    const chunks: Buffer[] = [];
    let size = 0;
    const maxBytes = 32 * 1024;

    req.on('data', (chunk: Buffer) => {
      size += chunk.length;
      if (size > maxBytes) {
        reject(new Error('PAYLOAD_TOO_LARGE'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const raw = Buffer.concat(chunks).toString('utf8');
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('INVALID_JSON'));
      }
    });

    req.on('error', reject);
  });
}

function getClientIp(req: IncomingMessage): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  if (Array.isArray(forwarded) && forwarded.length > 0) {
    return forwarded[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    if (req.method !== 'POST') {
      res.setHeader('Allow', 'POST');
      return res.status(405).json({
        ok: false,
        code: 'INVALID_INPUT',
        message: 'Method not allowed. Use POST.',
      });
    }

    const originCheck = verifyApiOrigin(req.headers);
    if (!originCheck.allowed) {
      return res.status(403).json({
        ok: false,
        code: 'ORIGIN_FORBIDDEN',
        message: originCheck.reason || 'Request origin not allowed.',
      });
    }

    let body: unknown;
    try {
      body = await readJsonBody(req);
    } catch (err: unknown) {
      const msg =
        err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE'
          ? 'Request payload is too large.'
          : 'Invalid JSON request body.';
      return res.status(400).json({
        ok: false,
        code: 'INVALID_INPUT',
        message: msg,
      });
    }

    const result = await handleChatRequest(body, getClientIp(req));
    if (result.headers) {
      for (const [key, value] of Object.entries(result.headers)) {
        res.setHeader(key, value);
      }
    }
    return res.status(result.status).json(result.body);
  } catch (err: unknown) {
    const summary = err instanceof Error ? err.message : 'Unexpected chat serverless fault';
    await logServerError('/api/chat', 'SERVERLESS_ERROR', summary);
    return res.status(500).json({
      ok: false,
      code: 'AI_UPSTREAM_ERROR',
      message: 'Unable to process chat request right now. Switched to Demo Scripted Fallback.',
    });
  }
}
