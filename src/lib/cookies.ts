export const CONSENT_COOKIE_NAME = 'parmbeer_consent';
export const LEAD_SUBMITTED_COOKIE_NAME = 'parmbeer_lead_submitted';

export type CookieConsentStatus = 'accepted' | 'declined' | null;

export function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = document.cookie.match(new RegExp(`(?:^|; )${escaped}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

export function setCookie(name: string, value: string, days = 180): void {
  if (typeof document === 'undefined') return;
  const maxAge = Math.max(0, Math.floor(days * 86400));
  const isHttps = typeof window !== 'undefined' && window.location.protocol === 'https:';
  const secureFlag = isHttps ? '; Secure' : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${maxAge}; Path=/; SameSite=Lax${secureFlag}`;
}

export function getConsentStatus(): CookieConsentStatus {
  const val = getCookie(CONSENT_COOKIE_NAME);
  if (val === 'accepted' || val === 'declined') return val;
  return null;
}
