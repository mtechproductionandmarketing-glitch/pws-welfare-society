import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { verifyTurnstile } from '@/lib/utils/turnstile';
import { rateLimit, getClientIp } from '@/lib/utils/rate-limit';

// Turnstile token is optional here so the compact footer subscribe
// form (no visible widget) still works; when a token IS supplied
// (e.g. a future full-page subscribe form) it is verified. Rate
// limiting + email format validation apply unconditionally either way.
const subscribeSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address.').max(255),
  turnstileToken: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const { success } = await rateLimit(`newsletter:${ip}`);
    if (!success) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again in a minute.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = subscribeSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid email address.' },
        { status: 400 }
      );
    }

    const { email, turnstileToken } = parsed.data;

    if (turnstileToken) {
      const verified = await verifyTurnstile(turnstileToken, ip);
      if (!verified) {
        return NextResponse.json(
          { error: 'Verification failed. Please try again.' },
          { status: 400 }
        );
      }
    }

    const supabase = await createClient();

    // Duplicate email handling: the unique constraint on email will
    // reject a second insert. We treat "already subscribed and active"
    // as a friendly success, and reactivate a previously-unsubscribed
    // email is left to admin action (not automatic, to avoid re-opting
    // someone in without their fresh consent) — we just tell them
    // their subscription is already on file.
    const { error } = await supabase.from('newsletter_subscribers').insert({ email });

    if (error) {
      if (error.code === '23505') {
        // unique_violation
        return NextResponse.json({
          ok: true,
          message: 'You are already subscribed to our newsletter.',
        });
      }
      console.error('[newsletter] insert failed', error);
      return NextResponse.json(
        { error: 'Unable to subscribe right now. Please try again later.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[newsletter] unexpected error', err);
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
