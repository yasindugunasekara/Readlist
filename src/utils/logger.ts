/**
 * Small logger that never prints secrets. Any key that looks like a token
 * or password is replaced with "[REDACTED]", and nothing is printed in
 * production builds.
 */
const SECRET_KEY = /(token|password|authorization|secret)/i;
const BEARER = /Bearer\s+[A-Za-z0-9._~+/=-]+/g;
const JWT = /eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+/g;

export function redact(value: unknown, depth = 0): unknown {
  if (depth > 5) {
    return '[Object]';
  }
  if (typeof value === 'string') {
    return value
      .replace(BEARER, 'Bearer [REDACTED]')
      .replace(JWT, '[REDACTED]');
  }
  if (Array.isArray(value)) {
    return value.map(v => redact(v, depth + 1));
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value)) {
      out[k] = SECRET_KEY.test(k) ? '[REDACTED]' : redact(v, depth + 1);
    }
    return out;
  }
  return value;
}

const enabled = typeof __DEV__ !== 'undefined' ? __DEV__ : false;

export const logger = {
  warn(message: string, details?: unknown) {
    if (enabled) {
      console.warn(
        `[ReadList] ${message}`,
        details === undefined ? '' : redact(details),
      );
    }
  },
  error(message: string, details?: unknown) {
    if (enabled) {
      console.error(
        `[ReadList] ${message}`,
        details === undefined ? '' : redact(details),
      );
    }
  },
};
