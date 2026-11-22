'use client';

import { UserProfile } from '@/types';
import { StatCard } from '@/components/ui/stat-card';
import { calculateTotalBalance, formatCurrency } from '@/lib/calculations';
import { useRetirementSummary } from '@/contexts/retirement-engine-context';
import { useRetirementState } from '@/contexts/retirement-store-context';

interface StatsCardsProps {
  profile: UserProfile;
}

export function StatsCards({ profile }: StatsCardsProps) {
  const { totalBalance: portfolioToday, totalContributions: monthlyContributions } = useRetirementSummary();
  const { accounts } = useRetirementState();
  const emergencyCash = calculateTotalBalance(accounts.filter((account) => account.isEmergencyCash));

  const savingsRate = profile.annualSalary > 0
    ? Math.round((monthlyContributions * 12 / profile.annualSalary) * 100)
    : null;

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <StatCard
        label="Portfolio today"
        value={formatCurrency(portfolioToday)}
        subValue={emergencyCash > 0 ? `Includes ${formatCurrency(emergencyCash)} emergency cash` : undefined}
      />
      <StatCard label="Saved each month" value={formatCurrency(monthlyContributions)} />
      <StatCard
        label="Of salary saved"
        value={savingsRate !== null ? `${savingsRate}%` : '–'}
        subValue={savingsRate !== null ? undefined : 'Add your salary in Your details to see this'}
      />
      <StatCard label={profile.targetIsEnough ? 'Lifestyle Enough' : 'Retirement target'} value={formatCurrency(profile.targetAmount)} />
    </div>
  );
}
