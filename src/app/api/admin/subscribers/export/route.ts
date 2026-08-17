import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { AuthError, requireAdmin } from '@/lib/auth/require-admin';
import { toCsv } from '@/lib/utils/csv';

export async function GET() {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const { data, error } = await supabase
      .from('newsletter_subscribers')
      .select('*')
      .order('subscribed_at', { ascending: false });

    if (error) {
      return NextResponse.json({ error: 'Unable to export subscribers.' }, { status: 500 });
    }

    const csv = toCsv(data ?? [], ['email', 'is_active', 'subscribed_at', 'unsubscribed_at']);

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv; charset=utf-8',
        'Content-Disposition': `attachment; filename="pws-subscribers-${new Date().toISOString().slice(0, 10)}.csv"`,
      },
    });
  } catch (err) {
    if (err instanceof AuthError) return NextResponse.json({ error: err.message }, { status: err.status });
    return NextResponse.json({ error: 'Something went wrong.' }, { status: 500 });
  }
}
