// ============================================================
// SpendSphere – Centralised TypeScript Types
// ============================================================

export type Category =
  | 'Food'
  | 'Transport'
  | 'Shopping'
  | 'Bills'
  | 'Entertainment'
  | 'Health'
  | 'Education'
  | 'Travel'
  | 'Other';

export type PaymentMethod = 'Cash' | 'UPI' | 'Card' | 'NetBanking';

export type Currency = '₹' | '$' | '€' | '£';
export type CurrencyCode = 'INR' | 'USD' | 'EUR' | 'GBP';

export interface CurrencyOption {
  symbol: Currency;
  code: CurrencyCode;
  label: string;
}

export interface Expense {
  id: string;
  userId: string;
  amount: number;
  category: Category;
  date: string;          // ISO 8601
  paymentMethod: PaymentMethod;
  notes: string;
  tags: string[];
  receiptUrl?: string | null;
  isRecurring: boolean;
  recurringFrequency?: 'daily' | 'weekly' | 'monthly' | null;
  billId?: string | null;
  createdAt: string;
  updatedAt?: string;
}

export interface Budget {
  userId: string;
  month: string;         // YYYY-MM
  totalLimit: number;
  categoryLimits: Partial<Record<Category, number>>;
  rolloverUnused: boolean;
  updatedAt?: string;
}

export type BillRecurrence = 'none' | 'weekly' | 'monthly' | 'yearly';
export type BillStatus = 'unpaid' | 'paid';

export interface Bill {
  id: string;
  userId: string;
  name: string;
  amount: number;
  dueDate: string;       // ISO date string (YYYY-MM-DD)
  category: Category;
  recurrence: BillRecurrence;
  reminderDays: number;  // 0 = same day, 1 = 1 day before, 3 = 3 days before
  status: BillStatus;
  linkedExpenseId?: string | null;
  notes: string;
  createdAt: string;
  updatedAt?: string;
}

export type AlertSeverity = 'info' | 'warning' | 'danger';
export type AlertType =
  | 'budget_50'
  | 'budget_80'
  | 'budget_100'
  | 'category_budget'
  | 'unusual_expense'
  | 'daily_limit'
  | 'bill_reminder'
  | 'bill_overdue'
  | 'goal_complete';

export interface Alert {
  id: string;
  userId: string;
  type: AlertType;
  severity: AlertSeverity;
  message: string;
  dismissed: boolean;
  billId?: string;
  expenseId?: string;
  categoryName?: string;
  threshold?: number;
  createdAt: string;
  dismissedAt?: string;
}

export interface SavingsGoal {
  id: string;
  userId: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
  deadline?: string;
  emoji: string;
  color: string;
  createdAt: string;
  completedAt?: string;
}

export type WishlistCooldown = 24 | 48 | 168; // hours

export interface WishlistItem {
  id: string;
  userId: string;
  name: string;
  amount: number;
  category: Category;
  cooldownDurationHours: WishlistCooldown;
  cooldownExpiresAt: number;  // epoch ms
  status: 'waiting' | 'bought' | 'removed';
  createdAt: string;
  updatedAt?: string;
}

export interface HealthScoreFactors {
  budgetAdherence: { score: number; max: 30; spent: number; limit: number };
  savingsProgress: { score: number; max: 25; saved: number; target: number };
  spendingConsistency: { score: number; max: 20; stdDev: number; avg: number };
  emergencyReserve: { score: number; max: 25; reserve: number; target: number };
}

export interface HealthScoreSnapshot {
  month: string;
  score: number;
  factors: HealthScoreFactors;
  calculatedAt: string;
}

export interface UserSettings {
  monthlyIncome: number;
  hourlyWage: number;
  savingsReserve: number;      // amount to keep aside each month
  currency: CurrencyCode;
  theme: 'dark' | 'light';
  monthStartDate: number;       // 1–28
  notificationPreferences: {
    inApp: boolean;
    email: boolean;
  };
  customCategories: CustomCategory[];
}

export interface CustomCategory {
  name: string;
  color: string;
  emoji: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  passwordHash?: string;       // local mode only
  passwordSalt?: string;       // local mode only
  createdAt: string;
  loginActivity: LoginEvent[];
}

export interface LoginEvent {
  timestamp: string;
  device: string;
  location: string;
}

export interface ForecastScenario {
  label: 'Conservative' | 'Expected' | 'High';
  projectedTotal: number;
  projectedRemaining: number;
  exceedsBudget: boolean;
  exceedDate?: string;
}

export interface ForecastData {
  month: string;
  spentSoFar: number;
  budget: number;
  daysLeft: number;
  daysInMonth: number;
  avgDailySpend: number;
  recentAvgDailySpend: number;
  stdDevDailySpend: number;
  unpaidBillsTotal: number;
  scenarios: ForecastScenario[];
  confidence: 'Low' | 'Medium' | 'High';
  dataPointsUsed: number;
}

// Simulator result for "Can I Afford This?"
export interface SimulatorResult {
  verdict: 'safe' | 'risky' | 'not_recommended';
  remainingAfter: number;
  safeDailyAfter: number;
  categoryOverBy?: number;
  totalOverBy?: number;
  categoryName?: string;
  exceedsReservedBills: boolean;
  suggestion: string;
  hoursOfWork?: number;
  percentOfSafeToSpend?: number;
}

export interface SafeToSpendBreakdown {
  monthlyBudget: number;
  spentSoFar: number;
  unpaidBillsDueThisMonth: number;
  savingsReserve: number;
  safeToSpend: number;
  isShortfall: boolean;
}
