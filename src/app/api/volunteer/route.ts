import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { volunteerFormSchema } from '@/lib/validation/schemas';
import { verifyTurnstile } from '@/lib/utils/turnstile';
import { rateLimit, getClientIp } from '@/lib/utils/rate-limit';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const { success } = await rateLimit(`volunteer:${ip}`);
    if (!success) {
      return NextResponse.json(
        { error: 'Too many requests. Please try again in a minute.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const parsed = volunteerFormSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Invalid submission.' },
        { status: 400 }
      );
    }

    const { name, email, phone, department_batch, message, form_type, turnstileToken } =
      parsed.data;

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
      phone: phone || null,
      department_batch: department_batch || null,
      message,
      form_type,
    });

    if (error) {
      console.error('[volunteer] insert failed', error);
      return NextResponse.json(
        { error: 'Unable to submit your response right now. Please try again later.' },
        { status: 500 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[volunteer] unexpected error', err);
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
