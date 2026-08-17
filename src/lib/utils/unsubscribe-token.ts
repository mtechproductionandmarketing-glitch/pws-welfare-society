import 'server-only';
import { createHmac, timingSafeEqual } from 'crypto';

function getSecret(): string {
  const secret = process.env.UNSUBSCRIBE_TOKEN_SECRET;
  if (!secret) {
    console.warn(
      '[unsubscribe-token] UNSUBSCRIBE_TOKEN_SECRET not set — using an insecure ' +
        'development fallback. Set a real secret before production (openssl rand -hex 32).'
    );
    return 'dev-only-insecure-fallback-secret';
  }
  return secret;
}

/** Generates a signed token for a one-click unsubscribe link, e.g. in a newsletter email footer. */
export function generateUnsubscribeToken(email: string): string {
  return createHmac('sha256', getSecret()).update(email.toLowerCase().trim()).digest('hex');
}

/** Verifies an unsubscribe token against the email it claims to authorize, using constant-time comparison. */
export function verifyUnsubscribeToken(email: string, token: string): boolean {
  const expected = generateUnsubscribeToken(email);
  const expectedBuf = Buffer.from(expected, 'hex');
  const providedBuf = Buffer.from(token, 'hex');
  if (expectedBuf.length !== providedBuf.length) return false;
  return timingSafeEqual(expectedBuf, providedBuf);
}
