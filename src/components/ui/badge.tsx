import { cn } from '@/lib/utils/cn';

const tones = {
  neutral: 'bg-pws-charcoal/10 text-pws-charcoal/70',
  success: 'bg-pws-secondary/15 text-pws-tertiary',
  warning: 'bg-amber-100 text-amber-700',
  danger: 'bg-red-100 text-red-700',
} as const;

export function Badge({
  children,
  tone = 'neutral',
  className,
}: {
  children: React.ReactNode;
  tone?: keyof typeof tones;
  className?: string;
}) {
  return (
    <span
      className={cn(
        'inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize',
        tones[tone],
        className
      )}
    >
      {children}
    </span>
  );
}
