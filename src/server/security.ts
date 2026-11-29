import type {IncomingHttpHeaders} from 'node:http';

export interface OriginCheckResult {
  allowed: boolean;
  origin: string | null;
  reason?: string;
}

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
  remaining: number;
}

interface RateBucket {
  timestamps: number[];
}

const rateBuckets = new Map<string, RateBucket>();

export function cleanText(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function isValidIsoDateNotPast(dateStr: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const parsed = new Date(`${dateStr}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  const now = new Date();
  const todayUtc = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  return parsed.getTime() >= todayUtc.getTime();
}

export function parseAllowedOrigins(): Set<string> {
  const allowed = new Set<string>();
  const rawList = (process.env.ALLOWED_ORIGINS || '').split(',');
  for (const item of rawList) {
    const trimmed = item.trim().replace(/\/+$/, '');
    if (trimmed) {
      try {
        allowed.add(new URL(trimmed).origin.toLowerCase());
      } catch {
        // Ignore malformed entries
      }
    }
  }
  const appUrl = (process.env.APP_URL || '').trim();
  if (appUrl && appUrl !== 'MY_APP_URL') {
    try {
      allowed.add(new URL(appUrl).origin.toLowerCase());
    } catch {
      // Ignore malformed APP_URL
    }
  }
  const vercelUrl = (process.env.VERCEL_URL || '').trim();
  if (vercelUrl) {
    allowed.add(`https://${vercelUrl.replace(/^https?:\/\//, '').toLowerCase()}`);
  }
  return allowed;
}

export function verifyApiOrigin(headers: IncomingHttpHeaders): OriginCheckResult {
  const originHeader = typeof headers.origin === 'string' ? headers.origin.trim() : '';
  const refererHeader = typeof headers.referer === 'string' ? headers.referer.trim() : '';
  const secFetchSite =
    typeof headers['sec-fetch-site'] === 'string' ? headers['sec-fetch-site'].toLowerCase() : '';

  const forwardedHost =
    typeof headers['x-forwarded-host'] === 'string' ? headers['x-forwarded-host'].split(',')[0].trim() : '';
  const hostHeader = forwardedHost || (typeof headers.host === 'string' ? headers.host.trim() : '');

  const explicitAllowed = parseAllowedOrigins();

  const isHostnameAllowed = (candidateOrigin: string): boolean => {
    try {
      const parsed = new URL(candidateOrigin);
      const normalizedOrigin = parsed.origin.toLowerCase();
      if (explicitAllowed.has(normalizedOrigin)) return true;
      if (hostHeader && parsed.host.toLowerCase() === hostHeader.toLowerCase()) return true;
      if (
        process.env.NODE_ENV !== 'production' &&
        (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
      ) {
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  if (originHeader) {
    if (originHeader === 'null' || !isHostnameAllowed(originHeader)) {
      return {
        allowed: false,
        origin: originHeader,
        reason: 'Cross-origin API request rejected by Origin policy.',
      };
    }
    return {allowed: true, origin: originHeader};
  }

  if (secFetchSite === 'cross-site') {
    if (refererHeader && isHostnameAllowed(refererHeader)) {
      return {allowed: true, origin: refererHeader};
    }
    return {
      allowed: false,
      origin: refererHeader || null,
      reason: 'Cross-site request rejected by Fetch Metadata policy.',
    };
  }

  if (refererHeader && !isHostnameAllowed(refererHeader)) {
    return {
      allowed: false,
      origin: refererHeader,
      reason: 'Cross-origin Referer rejected by Origin policy.',
    };
  }

  return {allowed: true, origin: null};
}

export function checkRateLimit(
  scope: 'chat' | 'submit',
  clientKey: string
): RateLimitResult {
  const maxEnv =
    scope === 'chat'
      ? Number(process.env.CHAT_RATE_LIMIT_MAX)
      : Number(process.env.SUBMISSION_RATE_LIMIT_MAX);
  const winEnv =
    scope === 'chat'
      ? Number(process.env.CHAT_RATE_LIMIT_WINDOW_MS)
      : Number(process.env.SUBMISSION_RATE_LIMIT_WINDOW_MS);

  const defaultMax = scope === 'chat' ? 20 : 12;
  const maxRequests =
    Number.isFinite(maxEnv) && maxEnv > 0 ? Math.min(maxEnv, 120) : defaultMax;
  const windowMs =
    Number.isFinite(winEnv) && winEnv >= 1000 ? Math.min(winEnv, 3600000) : 60000;

  const bucketKey = `${scope}:${clientKey || 'unknown'}`;
  const now = Date.now();
  const cutoff = now - windowMs;

  if (rateBuckets.size > 3000) {
    for (const [key, bucket] of rateBuckets.entries()) {
      const fresh = bucket.timestamps.filter((ts) => ts > cutoff);
      if (fresh.length === 0) {
        rateBuckets.delete(key);
      } else {
        bucket.timestamps = fresh;
      }
    }
  }

  const existing = rateBuckets.get(bucketKey) || {timestamps: []};
  const recent = existing.timestamps.filter((ts) => ts > cutoff);

  if (recent.length >= maxRequests) {
    const oldest = recent[0] || now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - now) / 1000));
    rateBuckets.set(bucketKey, {timestamps: recent});
    return {allowed: false, retryAfterSeconds, remaining: 0};
  }

  recent.push(now);
  rateBuckets.set(bucketKey, {timestamps: recent});
  return {
    allowed: true,
    retryAfterSeconds: 0,
    remaining: Math.max(0, maxRequests - recent.length),
  };
}

export function isSafeWebhookUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '169.254.169.254' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}
