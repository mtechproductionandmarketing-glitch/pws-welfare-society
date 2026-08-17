import { type NextRequest } from 'next/server';
import { updateSession } from '@/lib/supabase/middleware';

// Next.js 16 renamed the middleware.ts file convention to proxy.ts; the
// exported function must be named `proxy` (or be a default export).
// Behavior and the `config.matcher` export are unchanged from the prior
// middleware convention — see https://nextjs.org/docs/app/api-reference/file-conventions/proxy
export async function proxy(request: NextRequest) {
  return await updateSession(request);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except static assets, so session
     * refresh + admin gating runs on every page and API route while
     * skipping Next.js internals and static files.
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|webp|gif)$).*)',
  ],
};
