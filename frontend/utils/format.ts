import type { BudgetTier, SpiceLevel } from '~/types';

export const KHR_RATE = 4000;

export function formatUsd(value: number): string {
  const digits = Number.isInteger(value) ? 0 : 2;
  return `$${value.toLocaleString('en-US', {
    minimumFractionDigits: digits,
    maximumFractionDigits: 2,
  })}`;
}

export function formatKhr(value: number): string {
  return `${Math.round(value).toLocaleString('en-US')} KHR`;
}

export const BUDGET_TIER_LABELS: Record<BudgetTier, string> = {
  budget: 'Budget Backpacker',
  comfort: 'Comfort Explorer',
  premium: 'Premium Traveler',
};

export function budgetTierLabel(tier: BudgetTier): string {
  return BUDGET_TIER_LABELS[tier] ?? tier;
}

export const SPICE_LABELS: Record<SpiceLevel, string> = {
  mild: 'Mild',
  medium: 'Medium',
  spicy: 'Spicy',
};

export function tierBadgeClasses(tier: BudgetTier): string {
  switch (tier) {
    case 'budget':
      return 'bg-forest-100 text-forest-700';
    case 'comfort':
      return 'bg-temple-100 text-temple-800';
    default:
      return 'bg-clay-100 text-clay-700';
  }
}

export function spiceBadgeClasses(level: SpiceLevel): string {
  switch (level) {
    case 'mild':
      return 'bg-forest-100 text-forest-700';
    case 'medium':
      return 'bg-temple-100 text-temple-800';
    default:
      return 'bg-clay-100 text-clay-700';
  }
}

export function apiErrorMessage(error: unknown): string {
  const typed = error as {
    data?: { error?: string; message?: string };
    message?: string;
  };
  if (typed?.data?.error) return typed.data.error;
  if (typed?.data?.message) return typed.data.message;
  if (typed?.message) return typed.message;
  return 'Something went wrong. Please try again.';
}

export function formatDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}