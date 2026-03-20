import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const INVESTMENT_TIERS = [
  {
    id: 'starter',
    name: 'Starter Plan',
    dailyReturn: 1.5,
    minAmount: 100,
    maxAmount: 999,
    color: 'emerald',
  },
  {
    id: 'pro',
    name: 'Pro Plan',
    dailyReturn: 2.5,
    minAmount: 1000,
    maxAmount: 4999,
    color: 'blue',
  },
  {
    id: 'whale',
    name: 'Whale Plan',
    dailyReturn: 4.0,
    minAmount: 5000,
    maxAmount: 50000,
    color: 'violet',
  },
];
