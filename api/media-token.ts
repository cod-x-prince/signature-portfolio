import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  createSignedMediaToken,
  getHeaderValue,
  isAllowedMediaOrigin,
  MEDIA_TOKEN_TTL_SECONDS,
  normalizeMediaKey,
  resolveMediaSigningSecret,
} from './_lib/media-security.js';

type ApiRequest = IncomingMessage & {
  query?: Record<string, string | string[] | undefined>;
  body?: unknown;
};

type ApiResponse = ServerResponse & {
  status?: (code: number) => ApiResponse;
  json?: (data: unknown) => void;
};

function sendJson(
  res: ApiResponse,
  statusCode: number,
  data: Record<string, unknown>
): void {
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  if (typeof res.status === 'function') {
    const statusRes = res.status(statusCode);
    if (typeof statusRes.json === 'function') {
      statusRes.json(data);
      return;
    }
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

async function extractRequestedFile(req: ApiRequest): Promise<string | null> {
  if (req.query?.file) {
    return getHeaderValue(req.query.file);
  }

  const host = getHeaderValue(req.headers.host) || 'localhost';
  const parsedUrl = new URL(req.url || '/', `http://${host}`);
  const fromQuery = parsedUrl.searchParams.get('file');
  if (fromQuery) return fromQuery;

  if (req.method === 'POST') {
    if (req.body && typeof req.body === 'object' && 'file' in req.body) {
      const val = (req.body as { file?: unknown }).file;
      return typeof val === 'string' ? val : null;
    }
    const chunks: Buffer[] = [];
    let total = 0;
    for await (const chunk of req) {
      const buf = typeof chunk === 'string' ? Buffer.from(chunk) : chunk;
      total += buf.length;
      if (total > 8192) return null;
      chunks.push(buf);
    }
    const raw = Buffer.concat(chunks).toString('utf8').trim();
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as { file?: unknown };
      return typeof parsed.file === 'string' ? parsed.file : null;
    } catch {
      return null;
    }
  }

  return null;
}

/**
 * Vercel Serverless Function (`GET` / `POST /api/media-token`)
 * Issues a short-lived HMAC-SHA256 signed URL for an allowlisted video key.
 */
export default async function handler(
  req: ApiRequest,
  res: ApiResponse
): Promise<void> {
  if (req.method !== 'GET' && req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  if (!isAllowedMediaOrigin(req)) {
    sendJson(res, 403, { error: 'Forbidden origin' });
    return;
  }

  const secret = resolveMediaSigningSecret();
  if (!secret) {
    sendJson(res, 503, { error: 'Media signing secret is not configured.' });
    return;
  }

  const rawFile = await extractRequestedFile(req);
  const mediaKey = normalizeMediaKey(rawFile);
  if (!mediaKey) {
    sendJson(res, 403, { error: 'Forbidden or unknown media key.' });
    return;
  }

  const signed = createSignedMediaToken(
    mediaKey,
    secret,
    MEDIA_TOKEN_TTL_SECONDS
  );

  sendJson(res, 200, signed);
}
