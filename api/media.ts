import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  getHeaderValue,
  isAllowedMediaOrigin,
  isValidVideoFetchContext,
  normalizeMediaKey,
  resolveMediaSigningSecret,
  verifySignedMediaToken,
} from './_lib/media-security.js';
import { resolveMediaStream } from './_lib/media-storage.js';

type ApiRequest = IncomingMessage & {
  query?: Record<string, string | string[] | undefined>;
};

type ApiResponse = ServerResponse & {
  status?: (code: number) => ApiResponse;
  json?: (data: unknown) => void;
};

interface ByteRange {
  start: number;
  end: number;
}

function sendForbidden(res: ApiResponse, message: string): void {
  res.statusCode = 403;
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify({ error: message }));
}

function parseByteRange(
  rangeHeader: string,
  totalSize: number
): ByteRange | 'invalid' {
  const match = /^bytes=(\d*)-(\d*)$/i.exec(rangeHeader.trim());
  if (!match) return 'invalid';

  const [, rawStart, rawEnd] = match;
  if (!rawStart && !rawEnd) return 'invalid';

  let start: number;
  let end: number;

  if (!rawStart) {
    const suffixLength = Number(rawEnd);
    if (!Number.isSafeInteger(suffixLength) || suffixLength <= 0) {
      return 'invalid';
    }
    start = Math.max(0, totalSize - suffixLength);
    end = totalSize - 1;
  } else {
    start = Number(rawStart);
    end = rawEnd ? Number(rawEnd) : totalSize - 1;
  }

  if (
    !Number.isSafeInteger(start) ||
    !Number.isSafeInteger(end) ||
    start < 0 ||
    start >= totalSize ||
    end < start
  ) {
    return 'invalid';
  }

  return {
    start,
    end: Math.min(end, totalSize - 1),
  };
}

/**
 * Vercel Serverless Function (`GET` / `HEAD /api/media`)
 * Streams watermarked MP4 assets via HTTP 206 byte-range responses after
 * verifying HMAC signature, expiration, Origin/Referer, and video fetch context.
 */
export default async function handler(
  req: ApiRequest,
  res: ApiResponse
): Promise<void> {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.statusCode = 405;
    res.setHeader('Cache-Control', 'private, no-store');
    res.end('Method Not Allowed');
    return;
  }

  if (!isAllowedMediaOrigin(req)) {
    sendForbidden(res, 'Forbidden origin');
    return;
  }

  if (!isValidVideoFetchContext(req)) {
    sendForbidden(res, 'Forbidden fetch context');
    return;
  }

  const secret = resolveMediaSigningSecret();
  if (!secret) {
    sendForbidden(res, 'Media signing unavailable');
    return;
  }

  const host = getHeaderValue(req.headers.host) || 'localhost';
  const parsedUrl = new URL(req.url || '/', `http://${host}`);

  const rawFile =
    getHeaderValue(req.query?.file) || parsedUrl.searchParams.get('file');
  const rawExp =
    getHeaderValue(req.query?.exp) || parsedUrl.searchParams.get('exp');
  const rawSig =
    getHeaderValue(req.query?.sig) || parsedUrl.searchParams.get('sig');

  const mediaKey = normalizeMediaKey(rawFile);
  if (!mediaKey) {
    sendForbidden(res, 'Forbidden media key');
    return;
  }

  if (!verifySignedMediaToken(mediaKey, rawExp, rawSig, secret)) {
    sendForbidden(res, 'Invalid or expired media token');
    return;
  }

  const asset = await resolveMediaStream(mediaKey);
  if (!asset) {
    res.statusCode = 404;
    res.setHeader('Cache-Control', 'private, no-store');
    res.end('Not Found');
    return;
  }

  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Content-Type', asset.contentType);
  res.setHeader('Cache-Control', 'private, no-store');
  res.setHeader('Content-Disposition', 'inline');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  const rangeHeader = getHeaderValue(req.headers.range);

  if (rangeHeader) {
    const parsedRange = parseByteRange(rangeHeader, asset.size);
    if (parsedRange === 'invalid') {
      res.statusCode = 416;
      res.setHeader('Content-Range', `bytes */${asset.size}`);
      res.end();
      return;
    }

    const { start, end } = parsedRange;
    const chunkLength = end - start + 1;

    res.statusCode = 206;
    res.setHeader('Content-Range', `bytes ${start}-${end}/${asset.size}`);
    res.setHeader('Content-Length', String(chunkLength));

    if (req.method === 'HEAD') {
      res.end();
      return;
    }

    const stream = asset.createReadStream(start, end);
    const cleanup = () => {
      if ('destroy' in stream && typeof stream.destroy === 'function') {
        stream.destroy();
      }
    };
    res.on('close', cleanup);
    stream.on('error', () => {
      if (!res.headersSent) {
        res.statusCode = 500;
      }
      res.end();
    });
    stream.pipe(res);
    return;
  }

  res.statusCode = 200;
  res.setHeader('Content-Length', String(asset.size));

  if (req.method === 'HEAD') {
    res.end();
    return;
  }

  const stream = asset.createReadStream(0, Math.max(0, asset.size - 1));
  const cleanup = () => {
    if ('destroy' in stream && typeof stream.destroy === 'function') {
      stream.destroy();
    }
  };
  res.on('close', cleanup);
  stream.on('error', () => {
    if (!res.headersSent) {
      res.statusCode = 500;
    }
    res.end();
  });
  stream.pipe(res);
}
