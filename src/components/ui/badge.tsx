import { cn, type Tone } from '@/lib/utils';

const SERIES_TONES: Tone[] = ['isa', 'sipp', 'pension', 'gia', 'savings'];

interface BadgeProps {
  tone?: Tone;
  children: React.ReactNode;
  className?: string;
}

/** A small tag. Account types read as neutral tags with a dot in their series colour */
export function Badge({ tone = 'neutral', children, className }: BadgeProps) {
  return (
    <span className={cn(`badge tone-${tone}`, SERIES_TONES.includes(tone) && 'tone-series', className)}>
      {children}
    </span>
  );
}
