import { cn } from '@/lib/utils/cn';

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = 'left',
  className,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  className?: string;
}) {
  return (
    <div className={cn('max-w-2xl', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && (
        <p className="text-sm font-semibold uppercase tracking-wide text-pws-tertiary">
          {eyebrow}
        </p>
      )}
      <h2 className="font-display mt-2 text-3xl font-semibold text-pws-primary sm:text-4xl">
        {title}
      </h2>
      {description && <p className="mt-3 text-pws-charcoal/75">{description}</p>}
    </div>
  );
}
