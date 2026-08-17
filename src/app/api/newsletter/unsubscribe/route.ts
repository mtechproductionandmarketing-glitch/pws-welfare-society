import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { verifyUnsubscribeToken } from '@/lib/utils/unsubscribe-token';
import { rateLimit, getClientIp } from '@/lib/utils/rate-limit';

/**
 * One-click unsubscribe endpoint. RLS deliberately does not allow
 * anonymous UPDATE on newsletter_subscribers (see migration 0004), so
 * this uses the service-role admin client — but only after
 * independently verifying a signed token tied to the specific email,
 * which is the actual authorization here in place of a session.
 */
export async function GET(request: Request) {
  const ip = getClientIp(request);
  const { success } = await rateLimit(`unsubscribe:${ip}`);
  if (!success) {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429 });
  }

  const url = new URL(request.url);
  const email = url.searchParams.get('email');
  const token = url.searchParams.get('token');

  if (!email || !token || !verifyUnsubscribeToken(email, token)) {
    return NextResponse.json({ error: 'Invalid or expired unsubscribe link.' }, { status: 400 });
  }

  const supabase = createAdminClient();
  const { error } = await supabase
    .from('newsletter_subscribers')
    .update({ is_active: false, unsubscribed_at: new Date().toISOString() })
    .eq('email', email.toLowerCase().trim());

  if (error) {
    console.error('[newsletter-unsubscribe] update failed', error);
    return NextResponse.json({ error: 'Unable to process your request.' }, { status: 500 });
  }

  return NextResponse.json({ ok: true, message: 'You have been unsubscribed.' });
}
