'use client';

import { useEffect, useRef, useState } from 'react';

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: { sitekey: string; callback: (token: string) => void; 'error-callback'?: () => void }
      ) => string;
      reset: (widgetId?: string) => void;
    };
  }
}

/**
 * Renders the Cloudflare Turnstile spam-protection widget. If
 * NEXT_PUBLIC_TURNSTILE_SITE_KEY is not configured (local dev without
 * keys set up), renders nothing and calls onVerify with a placeholder
 * token so forms remain usable in development — server-side
 * verification (src/lib/utils/turnstile.ts) similarly no-ops without
 * a secret key, but logs a warning. Configure real keys before
 * production.
 */
export function TurnstileWidget({ onVerify }: { onVerify: (token: string) => void }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useEffect(() => {
    if (!siteKey) {
      // Dev fallback: no CAPTCHA configured yet.
      onVerify('dev-mode-no-turnstile-configured');
      return;
    }

    if (window.turnstile) {
      // Defer to a microtask so this doesn't set state synchronously
      // within the effect body itself.
      queueMicrotask(() => setScriptLoaded(true));
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js';
    script.async = true;
    script.defer = true;
    script.onload = () => setScriptLoaded(true);
    document.head.appendChild(script);

    return () => {
      script.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [siteKey]);

  useEffect(() => {
    if (!scriptLoaded || !siteKey || !containerRef.current || !window.turnstile) return;
    window.turnstile.render(containerRef.current, {
      sitekey: siteKey,
      callback: onVerify,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scriptLoaded, siteKey]);

  if (!siteKey) return null;

  return <div ref={containerRef} />;
}
