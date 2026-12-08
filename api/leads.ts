import type { IncomingMessage, ServerResponse } from 'node:http';

interface LeadPayload {
  name?: string;
  email?: string;
  phone?: string;
  pageUrl?: string;
  referrer?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  consentAccepted?: boolean;
  website?: string; // Honeypot
}

type ApiRequest = IncomingMessage & { body?: unknown };
type ApiResponse = ServerResponse & {
  status?: (code: number) => ApiResponse;
  json?: (data: unknown) => void;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function sendJson(res: ApiResponse, statusCode: number, data: Record<string, unknown>): void {
  if (typeof res.status === 'function' && typeof res.json === 'function') {
    res.status(statusCode).json(data);
    return;
  }
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(data));
}

async function readJsonBody(req: ApiRequest): Promise<LeadPayload> {
  if (req.body && typeof req.body === 'object') {
    return req.body as LeadPayload;
  }
  if (typeof req.body === 'string') {
    return JSON.parse(req.body) as LeadPayload;
  }

  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  const raw = Buffer.concat(chunks).toString('utf8').trim();
  return raw ? (JSON.parse(raw) as LeadPayload) : {};
}

function sanitizeField(value: unknown, maxLen = 200): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

/**
 * Vercel Serverless Function (`POST /api/leads`) forwarding consented visitor contact details
 * to a Google Apps Script Web App bound to a Google Sheet.
 */
export default async function handler(req: ApiRequest, res: ApiResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  let body: LeadPayload;
  try {
    body = await readJsonBody(req);
  } catch {
    sendJson(res, 400, { error: 'Invalid JSON request body' });
    return;
  }

  // Silently accept honeypot triggers without forwarding to Google Sheets
  if (sanitizeField(body.website)) {
    sendJson(res, 200, { ok: true });
    return;
  }

  if (body.consentAccepted !== true) {
    sendJson(res, 400, { error: 'Cookie consent is required before submitting contact details.' });
    return;
  }

  const name = sanitizeField(body.name, 120);
  const email = sanitizeField(body.email, 180);
  const phone = sanitizeField(body.phone, 40);

  const hasValidEmail = Boolean(email && EMAIL_RE.test(email));
  const phoneDigits = phone.replace(/\D/g, '');
  const hasValidPhone = Boolean(phone && phoneDigits.length >= 7 && phoneDigits.length <= 18);

  if (!hasValidEmail && !hasValidPhone) {
    sendJson(res, 400, { error: 'Please provide a valid email address or phone number.' });
    return;
  }

  if (email && !hasValidEmail) {
    sendJson(res, 400, { error: 'Please enter a valid email address.' });
    return;
  }

  if (phone && !hasValidPhone) {
    sendJson(res, 400, { error: 'Please enter a valid phone / WhatsApp number.' });
    return;
  }

  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL;
  if (!webhookUrl) {
    sendJson(res, 503, {
      error: 'Google Sheets webhook is not configured yet (missing GOOGLE_SHEETS_WEBHOOK_URL).',
    });
    return;
  }

  const sheetPayload = {
    timestamp: new Date().toISOString(),
    name,
    email,
    phone,
    pageUrl: sanitizeField(body.pageUrl, 300),
    referrer: sanitizeField(body.referrer, 300),
    utmSource: sanitizeField(body.utmSource, 100),
    utmMedium: sanitizeField(body.utmMedium, 100),
    utmCampaign: sanitizeField(body.utmCampaign, 100),
    consent: 'accepted',
  };

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const upstream = await fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(sheetPayload),
      signal: controller.signal,
    });

    if (!upstream.ok) {
      sendJson(res, 502, { error: 'Failed to save details to Google Sheet.' });
      return;
    }

    sendJson(res, 200, { ok: true });
  } catch {
    sendJson(res, 502, { error: 'Timed out or failed while connecting to Google Sheet.' });
  } finally {
    clearTimeout(timeout);
  }
}
