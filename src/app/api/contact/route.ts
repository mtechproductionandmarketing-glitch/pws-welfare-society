import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { contactFormSchema } from '@/lib/validation/schemas';
import { verifyTurnstile } from '@/lib/utils/turnstile';
import { rateLimit, getClientIp } from '@/lib/utils/rate-limit';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const { success } = await rateLimit(`contact:${ip}`);
    if (!success) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again in a minute.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = contactFormSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid submission.' },
        { status: 400 }
      );
    }

    const { name, email, subject, message, turnstileToken } = parsed.data;

    const verified = await verifyTurnstile(turnstileToken, ip);
    if (!verified) {
      return NextResponse.json(
        { error: 'Verification failed. Please try again.' },
        { status: 400 }
      );
    }

    const supabase = await createClient();
    const { error } = await supabase.from('contact_messages').insert({
      name,
      email,
      subject: subject || null,
      message,
      form_type: 'contact',
    });

    if (error) {
      console.error('[contact] insert failed', error);
      return NextResponse.json(
        { error: 'Unable to submit your message right now. Please try again later.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[contact] unexpected error', err);
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
