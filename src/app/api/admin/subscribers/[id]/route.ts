import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { AuthError, requireAdmin } from '@/lib/auth/require-admin';

type Params = { params: Promise<{ id: string }> };

const updateSchema = z.object({ is_active: z.boolean() });

export async function PATCH(request: Request, { params }: Params) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid input.' }, { status: 400 });
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from('newsletter_subscribers')
      .update({
        is_active: parsed.data.is_active,
        unsubscribed_at: parsed.data.is_active ? null : new Date().toISOString(),
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('[subscribers-update] failed', error);
      return NextResponse.json({ error: 'Unable to update subscriber.' }, { status: 500 });
    }

    return NextResponse.json({ subscriber: data });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    await requireAdmin();
    const { id } = await params;
    const supabase = await createClient();
    const { error } = await supabase.from('newsletter_subscribers').delete().eq('id', id);
    if (error) {
      console.error('[subscribers-delete] failed', error);
      return NextResponse.json({ error: 'Unable to remove subscriber.' }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
