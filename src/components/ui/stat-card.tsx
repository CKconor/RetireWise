import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';

interface FigureProps {
  label: React.ReactNode;
  value: React.ReactNode;
  subValue?: React.ReactNode;
  className?: string;
}

/** A quiet label over a strong number */
export function Figure({ label, value, subValue, className }: FigureProps) {
  return (
    <div className={cn('min-w-0', className)}>
      <p className="text-xs text-ink-10">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-[-0.02em] tabular-nums text-ink-12">{value}</p>
      {subValue && <p className="mt-1 text-xs tabular-nums text-ink-10">{subValue}</p>}
    </div>
  );
}

interface StatCardProps extends FigureProps {
  /** Only for a figure that carries a status */
  valueClassName?: string;
}

export function StatCard({ valueClassName, className, value, ...figure }: StatCardProps) {
  return (
    <Card className={cn('px-5 py-5', className)}>
      <Figure {...figure} value={valueClassName ? <span className={valueClassName}>{value}</span> : value} />
    </Card>
  );
}
