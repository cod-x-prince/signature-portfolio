import crypto from 'node:crypto';
import type { IncomingMessage } from 'node:http';

export const MEDIA_TOKEN_TTL_SECONDS = 90;

const DEV_FALLBACK_SECRET = 'dev-only-insecure-media-signing-secret-do-not-use-in-prod';
let warnedMissingSecret = false;

export const ALLOWED_MEDIA_KEYS = new Set<string>([
  'showreel.mp4',
  'media/delivery/145k-viral-reel.mp4',
  'media/delivery/agency-offer-ad.mp4',
  'media/delivery/artmantram-story.mp4',
  'media/delivery/artmantram-village.mp4',
  'media/delivery/drishyam-exhibition.mp4',
  'media/delivery/perception-essay.mp4',
  'media/delivery/v2-1080p.mp4',
  'media/delivery/v3-1080p.mp4',
]);

const ALLOWED_ORIGINS = new Set<string>([
  'https://parmbeer.cv',
  'https://www.parmbeer.cv',
  'https://parmbeersingh.vercel.app',
]);

export function getHeaderValue(header: string | string[] | undefined): string {
  if (Array.isArray(header)) return header[0] ?? '';
  return header ?? '';
}

export function normalizeMediaKey(raw: string | null | undefined): string | null {
  if (typeof raw !== 'string') return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 200) return null;
  if (trimmed.includes('\0') || trimmed.includes('\\') || trimmed.includes('%')) return null;

  const normalized = trimmed.replace(/^\/+/, '');
  if (!normalized || normalized.includes('..') || normalized.includes('//')) return null;
  if (!/^[a-zA-Z0-9/_-]+\.mp4$/.test(normalized)) return null;
  if (!ALLOWED_MEDIA_KEYS.has(normalized)) return null;

  return normalized;
}

export function resolveMediaSigningSecret(): string | null {
  const configured = process.env.MEDIA_SIGNING_SECRET?.trim();
  if (configured && configured.length >= 16) {
    return configured;
  }

  const isProd =
    process.env.NODE_ENV === 'production' ||
    process.env.VERCEL === '1' ||
    process.env.VERCEL_ENV === 'production' ||
    process.env.VERCEL_ENV === 'preview';

  if (isProd) {
    return null;
  }

  if (!warnedMissingSecret) {
    warnedMissingSecret = true;
    console.warn(
      '[media-security] MEDIA_SIGNING_SECRET is missing; using local dev fallback secret. Set MEDIA_SIGNING_SECRET in .env.local.'
    );
  }
  return DEV_FALLBACK_SECRET;
}

export function isAllowedMediaOrigin(req: IncomingMessage): boolean {
  const rawSource =
    getHeaderValue(req.headers.origin) || getHeaderValue(req.headers.referer);
  if (!rawSource) return false;

  try {
    const parsed = new URL(rawSource);
    if (ALLOWED_ORIGINS.has(parsed.origin)) {
      return true;
    }

    if (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
    ) {
      return true;
    }

    const reqHost = getHeaderValue(req.headers['x-forwarded-host']) || getHeaderValue(req.headers.host);
    if (reqHost && parsed.host === reqHost && parsed.protocol === 'https:') {
      return true;
    }

    return false;
  } catch {
    return false;
  }
}

export function isValidVideoFetchContext(req: IncomingMessage): boolean {
  const secFetchDest = getHeaderValue(req.headers['sec-fetch-dest']).trim().toLowerCase();
  if (secFetchDest !== 'video') {
    return false;
  }

  const secFetchMode = getHeaderValue(req.headers['sec-fetch-mode']).trim().toLowerCase();
  if (secFetchMode === 'navigate') {
    return false;
  }

  return true;
}

export function createSignedMediaToken(
  mediaKey: string,
  secret: string,
  ttlSeconds = MEDIA_TOKEN_TTL_SECONDS
): { url: string; exp: number; expiresAt: number } {
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds;
  const payload = `${mediaKey}:${exp}`;
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('hex');

  return {
    url: `/api/media?file=${encodeURIComponent(mediaKey)}&exp=${exp}&sig=${sig}`,
    exp,
    expiresAt: exp * 1000,
  };
}

export function verifySignedMediaToken(
  mediaKey: string,
  expStr: string | null | undefined,
  sig: string | null | undefined,
  secret: string
): boolean {
  if (!expStr || !sig) return false;
  if (!/^\d+$/.test(expStr)) return false;
  if (!/^[a-f0-9]{64}$/i.test(sig)) return false;

  const exp = Number(expStr);
  const nowSec = Math.floor(Date.now() / 1000);
  if (!Number.isSafeInteger(exp) || exp < nowSec) {
    return false;
  }

  const payload = `${mediaKey}:${exp}`;
  const expectedHex = crypto.createHmac('sha256', secret).update(payload).digest('hex');

  const sigBuf = Buffer.from(sig.toLowerCase(), 'hex');
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (sigBuf.length !== expectedBuf.length) {
    return false;
  }

  return crypto.timingSafeEqual(sigBuf, expectedBuf);
}
