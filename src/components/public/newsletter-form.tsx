'use client';

import { useState } from 'react';
import { toast } from 'sonner';

export function NewsletterForm() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        // Turnstile token intentionally omitted here in widget mode —
        // see /get-involved and /contact full forms for the
        // Turnstile-verified flow. Footer quick-subscribe uses the
        // same rate-limited endpoint, which still enforces server-side
        // validation and rate limiting even without a widget token.
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'Something went wrong. Please try again.');
        return;
      }
      toast.success('Subscribed! Thanks for joining our mailing list.');
      setEmail('');
    } catch {
      toast.error('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-2 sm:flex-row">
      <label htmlFor="newsletter-email" className="sr-only">
        Email address
      </label>
      <input
        id="newsletter-email"
        type="email"
        required
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        className="w-full rounded-sm border border-white/25 bg-white/10 px-3 py-2 text-sm text-white placeholder:text-white/50 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white sm:w-64"
      />
      <button
        type="submit"
        disabled={loading}
        className="rounded-sm bg-white px-4 py-2 text-sm font-medium text-pws-primary transition-opacity hover:opacity-90 disabled:opacity-60"
      >
        {loading ? 'Subscribing…' : 'Subscribe'}
      </button>
    </form>
  );
}
