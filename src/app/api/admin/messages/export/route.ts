import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { AuthError, requireAdmin } from '@/lib/auth/require-admin';
import { toCsv } from '@/lib/utils/csv';

export async function GET() {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('contact_messages')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: 'Unable to export messages.' }, { status: 500 });
    }

    const csv = toCsv(data ?? [], [
      'name',
      'email',
      'phone',
      'department_batch',
      'subject',
      'message',
      'form_type',
      'status',
      'created_at',
    ]);

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="pws-messages-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
