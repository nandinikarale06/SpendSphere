import type { Category, CurrencyOption } from '@/types';

export const CATEGORIES: Category[] = [
  'Food', 'Transport', 'Shopping', 'Bills', 'Entertainment',
  'Health', 'Education', 'Travel', 'Other',
];

export const CATEGORY_COLORS: Record<Category, string> = {
  Food: '#FB923C',
  Transport: '#38BDF8',
  Shopping: '#F472B6',
  Bills: '#A78BFA',
  Entertainment: '#FACC15',
  Health: '#34D399',
  Education: '#60A5FA',
  Travel: '#2DD4BF',
  Other: '#94A3B8',
};

export const CATEGORY_EMOJIS: Record<Category, string> = {
  Food: '🍔',
  Transport: '🚗',
  Shopping: '🛍️',
  Bills: '📄',
  Entertainment: '🎬',
  Health: '💊',
  Education: '📚',
  Travel: '✈️',
  Other: '📦',
};

export const CURRENCIES: CurrencyOption[] = [
  { symbol: '₹', code: 'INR', label: 'Indian Rupee' },
  { symbol: '$', code: 'USD', label: 'US Dollar' },
  { symbol: '€', code: 'EUR', label: 'Euro' },
  { symbol: '£', code: 'GBP', label: 'British Pound' },
];

export const CURRENCY_SYMBOLS: Record<string, string> = {
  INR: '₹',
  USD: '$',
  EUR: '€',
  GBP: '£',
};

export const PAYMENT_METHODS = ['Cash', 'UPI', 'Card', 'NetBanking'] as const;

export const BUDGET_TEMPLATES = {
  Student: {
    totalLimit: 15000,
    categoryLimits: {
      Food: 4000,
      Transport: 1500,
      Shopping: 2000,
      Bills: 1500,
      Entertainment: 1000,
      Education: 3000,
      Health: 1000,
      Travel: 500,
      Other: 500,
    },
  },
  Family: {
    totalLimit: 60000,
    categoryLimits: {
      Food: 15000,
      Transport: 8000,
      Shopping: 8000,
      Bills: 10000,
      Entertainment: 3000,
      Education: 5000,
      Health: 5000,
      Travel: 4000,
      Other: 2000,
    },
  },
  Minimal: {
    totalLimit: 25000,
    categoryLimits: {
      Food: 8000,
      Transport: 3000,
      Shopping: 3000,
      Bills: 5000,
      Entertainment: 1000,
      Education: 2000,
      Health: 1500,
      Travel: 1000,
      Other: 500,
    },
  },
};

export const ORB_COLORS = {
  safe: '#34D399',
  moderate: '#FBBF24',
  danger: '#FB7185',
  critical: '#FF0040',
};

export const DEFAULT_SETTINGS = {
  monthlyIncome: 50000,
  hourlyWage: 0,
  savingsReserve: 5000,
  currency: 'INR' as const,
  theme: 'dark' as const,
  monthStartDate: 1,
  notificationPreferences: { inApp: true, email: false },
  customCategories: [],
};
