import { cn } from '@/lib/utils';

interface StatRowProps {
  label: React.ReactNode;
  value: React.ReactNode;
  hint?: React.ReactNode;
  className?: string;
}

/** A label on the left, its value on the right, and any hint under the value so narrow columns never collide */
export function StatRow({ label, value, hint, className }: StatRowProps) {
  return (
    <div className={cn('flex items-start justify-between gap-4 py-2', className)}>
      <span className="min-w-0 flex-1 text-sm text-ink-11">{label}</span>
      <span className="max-w-[60%] shrink-0 text-right">
        <span className="block text-sm text-ink-12">{value}</span>
        {hint && <span className="block text-xs text-ink-10">{hint}</span>}
      </span>
    </div>
  );
}
