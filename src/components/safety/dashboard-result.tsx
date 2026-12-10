'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { Card } from '@/components/ui/card';
import { describeVerdict, evaluateVerdict } from '@/lib/verdict';
import { hasSpending, useRetirementPlan } from './shared';

/** The Verdict in one line, linking to the full detail on Safety. */
export function DashboardResult() {
  const plan = useRetirementPlan();
  const summary = useMemo(
    () => (hasSpending(plan) ? describeVerdict(evaluateVerdict(plan), plan.profile.longLifeAge) : null),
    [plan]
  );

  return (
    <Card className="flex flex-row flex-wrap items-center justify-between gap-3 px-5 py-4">
      <p className="text-sm text-ink-12">{summary ?? 'Enter your retirement spending to see if you have enough.'}</p>
      <Link href="/safety" className="text-sm font-medium text-[var(--accent-11)] hover:underline underline-offset-4">
        {summary ? 'See Safety' : 'Go to Safety'} →
      </Link>
    </Card>
  );
}
