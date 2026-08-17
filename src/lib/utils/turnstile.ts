import 'server-only';

/**
 * Verifies a Cloudflare Turnstile token server-side. Required for all
 * public form submissions (contact, volunteer, newsletter) per SRD §19.
 *
 * If TURNSTILE_SECRET_KEY is not configured (e.g. local dev without
 * Turnstile keys set up yet), verification is skipped with a console
 * warning rather than hard-failing every form submission — but this
 * MUST be configured before production deployment.
 */
export async function verifyTurnstile(token: string, remoteIp?: string): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET_KEY;

  if (!secret) {
    console.warn(
      '[turnstile] TURNSTILE_SECRET_KEY not set — skipping CAPTCHA verification. ' +
        'Configure this before production deployment.'
    );
    return true;
  }

  try {
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        secret,
        response: token,
        ...(remoteIp ? { remoteip: remoteIp } : {}),
      }),
    });
    const data = await res.json();
    return data.success === true;
  } catch (err) {
    console.error('[turnstile] verification request failed', err);
    return false;
  }
}
