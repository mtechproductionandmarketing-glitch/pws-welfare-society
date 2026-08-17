import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { AuthError, requireAdmin } from '@/lib/auth/require-admin';

type Params = { params: Promise<{ id: string }> };

const updateSchema = z.object({
  status: z.enum(['unread', 'read', 'archived']),
});

export async function PATCH(request: Request, { params }: Params) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: 'Invalid status.' }, { status: 400 });
    }

    const supabase = await createClient();
    const { data, error } = await supabase
      .from('contact_messages')
      .update({ status: parsed.data.status })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.error('[messages-update] failed', error);
      return NextResponse.json({ error: 'Unable to update message.' }, { status: 500 });
    }

    return NextResponse.json({ message: data });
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
    const { error } = await supabase.from('contact_messages').delete().eq('id', id);
    if (error) {
      console.error('[messages-delete] failed', error);
      return NextResponse.json({ error: 'Unable to delete message.' }, { status: 500 });
    }
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
