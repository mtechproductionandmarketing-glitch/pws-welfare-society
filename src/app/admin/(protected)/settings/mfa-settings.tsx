'use client';

import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { ShieldCheck, ShieldOff } from 'lucide-react';
import { createClient } from '@/lib/supabase/client';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/field';
import { ConfirmDialog } from '@/components/admin/confirm-dialog';

interface Factor {
  id: string;
  status: string;
  friendly_name?: string;
}

export function MfaSettings() {
  const supabase = createClient();
  const [factors, setFactors] = useState<Factor[]>([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [factorId, setFactorId] = useState<string | null>(null);
  const [verifyCode, setVerifyCode] = useState('');
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    loadFactors();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadFactors() {
    setLoading(true);
    const { data, error } = await supabase.auth.mfa.listFactors();
    if (!error && data) {
      setFactors(data.totp.map((f) => ({ id: f.id, status: f.status, friendly_name: f.friendly_name })));
    }
    setLoading(false);
  }

  async function startEnroll() {
    setEnrolling(true);
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: 'totp' });
    if (error || !data) {
      toast.error(error?.message || 'Unable to start enrollment.');
      setEnrolling(false);
      return;
    }
    setFactorId(data.id);
    setQrCode(`data:image/svg+xml;utf-8,${data.totp.qr_code}`);
    setSecret(data.totp.secret);
  }

  async function confirmEnroll() {
    if (!factorId || !verifyCode.trim()) return;
    setVerifying(true);
    try {
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({
        factorId,
      });
      if (challengeError || !challenge) {
        toast.error(challengeError?.message || 'Unable to verify code.');
        return;
      }
      const { error: verifyError } = await supabase.auth.mfa.verify({
        factorId,
        challengeId: challenge.id,
        code: verifyCode.trim(),
      });
      if (verifyError) {
        toast.error('Incorrect code. Please try again.');
        return;
      }
      toast.success('Two-factor authentication enabled.');
      setQrCode(null);
      setSecret(null);
      setFactorId(null);
      setVerifyCode('');
      setEnrolling(false);
      loadFactors();
    } finally {
      setVerifying(false);
    }
  }

  async function unenroll(id: string) {
    const { error } = await supabase.auth.mfa.unenroll({ factorId: id });
    if (error) {
      toast.error('Unable to remove this factor.');
      return;
    }
    toast.success('Two-factor authentication removed.');
    loadFactors();
  }

  if (loading) {
    return <p className="text-sm text-pws-charcoal/50">Loading…</p>;
  }

  const verifiedFactor = factors.find((f) => f.status === 'verified');

  if (verifiedFactor) {
    return (
      <div className="flex items-center justify-between rounded-sm border border-pws-secondary/30 bg-pws-secondary/10 px-4 py-3">
        <div className="flex items-center gap-2 text-sm text-pws-primary">
          <ShieldCheck size={18} />
          Two-factor authentication is enabled.
        </div>
        <ConfirmDialog
          trigger={
            <button type="button" className="flex items-center gap-1 text-xs font-medium text-red-600 hover:underline">
              <ShieldOff size={14} /> Remove
            </button>
          }
          title="Remove two-factor authentication?"
          description="Your account will be less secure without a second verification step."
          confirmLabel="Remove"
          onConfirm={() => unenroll(verifiedFactor.id)}
        />
      </div>
    );
  }

  if (qrCode) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-pws-charcoal/70">
          Scan this QR code with an authenticator app (Google Authenticator, Authy, 1Password, etc.),
          then enter the 6-digit code it generates.
        </p>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={qrCode} alt="Two-factor authentication QR code" className="h-40 w-40 border border-pws-charcoal/10" />
        {secret && (
          <p className="text-xs text-pws-charcoal/50">
            Can&apos;t scan? Enter this code manually: <code className="font-mono">{secret}</code>
          </p>
        )}
        <TextField
          label="6-digit code"
          value={verifyCode}
          onChange={(e) => setVerifyCode(e.target.value)}
          inputMode="numeric"
          maxLength={6}
          placeholder="123456"
        />
        <div className="flex gap-2">
          <Button size="sm" onClick={confirmEnroll} loading={verifying} disabled={verifying || verifyCode.length < 6}>
            Verify & Enable
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setQrCode(null);
              setSecret(null);
              setFactorId(null);
              setEnrolling(false);
            }}
          >
            Cancel
          </Button>
        </div>
      </div>
    );
  }

  return (
    <Button size="sm" onClick={startEnroll} loading={enrolling} disabled={enrolling}>
      <ShieldCheck size={16} /> Enable Two-Factor Authentication
    </Button>
  );
}
