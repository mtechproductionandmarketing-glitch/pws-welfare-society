import type { LucideIcon } from 'lucide-react';
import { Inbox } from 'lucide-react';

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
}: {
  icon?: LucideIcon;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-sm border border-dashed border-pws-charcoal/20 bg-pws-offwhite/50 px-6 py-16 text-center">
      <Icon className="h-8 w-8 text-pws-charcoal/30" aria-hidden="true" />
      <p className="mt-3 font-medium text-pws-charcoal">{title}</p>
      {description && <p className="mt-1 text-sm text-pws-charcoal/60">{description}</p>}
    </div>
  );
}
