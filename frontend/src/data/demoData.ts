// ============================================================
// SpendSphere – Demo Data (3 months of realistic Indian expenses)
// Seed for local mode demo account
// ============================================================
import { format, subDays, subMonths, startOfMonth } from 'date-fns';
import type { Expense, Budget, Bill, SavingsGoal, WishlistItem, Alert, HealthScoreSnapshot, UserSettings } from '@/types';

const DEMO_USER_ID = 'demo_user_001';
const now = new Date();

function daysAgo(d: number) {
  return format(subDays(now, d), "yyyy-MM-dd'T'HH:mm:ss");
}
function monthDate(monthsBack: number, day: number) {
  const d = subMonths(now, monthsBack);
  d.setDate(day);
  return format(d, "yyyy-MM-dd'T'HH:mm:ss");
}
function currentMonth() { return format(now, 'yyyy-MM'); }
function prevMonth(n = 1) { return format(subMonths(now, n), 'yyyy-MM'); }

let idCounter = 1;
const uid = () => `demo_exp_${idCounter++}`;

export const DEMO_EXPENSES: Expense[] = [
  // ---- Current Month ----
  { id: uid(), userId: DEMO_USER_ID, amount: 349, category: 'Food', date: daysAgo(1), paymentMethod: 'UPI', notes: 'Swiggy – Biryani', tags: ['swiggy', 'lunch'], isRecurring: false, createdAt: daysAgo(1) },
  { id: uid(), userId: DEMO_USER_ID, amount: 219, category: 'Food', date: daysAgo(2), paymentMethod: 'UPI', notes: 'Zomato – Pizza', tags: ['zomato', 'dinner'], isRecurring: false, createdAt: daysAgo(2) },
  { id: uid(), userId: DEMO_USER_ID, amount: 155, category: 'Transport', date: daysAgo(2), paymentMethod: 'UPI', notes: 'Uber – College to home', tags: ['uber'], isRecurring: false, createdAt: daysAgo(2) },
  { id: uid(), userId: DEMO_USER_ID, amount: 899, category: 'Shopping', date: daysAgo(3), paymentMethod: 'Card', notes: 'Amazon – Book bag', tags: ['amazon'], isRecurring: false, createdAt: daysAgo(3) },
  { id: uid(), userId: DEMO_USER_ID, amount: 199, category: 'Entertainment', date: daysAgo(3), paymentMethod: 'Card', notes: 'Netflix monthly', tags: ['netflix', 'subscription'], isRecurring: true, recurringFrequency: 'monthly', createdAt: daysAgo(3) },
  { id: uid(), userId: DEMO_USER_ID, amount: 239, category: 'Bills', date: daysAgo(4), paymentMethod: 'UPI', notes: 'Jio Recharge – 2GB/day 28 days', tags: ['jio', 'mobile'], isRecurring: true, recurringFrequency: 'monthly', createdAt: daysAgo(4) },
  { id: uid(), userId: DEMO_USER_ID, amount: 450, category: 'Food', date: daysAgo(4), paymentMethod: 'Cash', notes: 'College canteen – weekly lunch', tags: ['canteen'], isRecurring: false, createdAt: daysAgo(4) },
  { id: uid(), userId: DEMO_USER_ID, amount: 85, category: 'Transport', date: daysAgo(5), paymentMethod: 'UPI', notes: 'Ola Share', tags: ['ola'], isRecurring: false, createdAt: daysAgo(5) },
  { id: uid(), userId: DEMO_USER_ID, amount: 1299, category: 'Health', date: daysAgo(5), paymentMethod: 'Card', notes: 'Pharmacy – vitamins', tags: ['pharmacy'], isRecurring: false, createdAt: daysAgo(5) },
  { id: uid(), userId: DEMO_USER_ID, amount: 2500, category: 'Education', date: daysAgo(6), paymentMethod: 'NetBanking', notes: 'Coursera subscription', tags: ['coursera', 'online'], isRecurring: true, recurringFrequency: 'monthly', createdAt: daysAgo(6) },
  { id: uid(), userId: DEMO_USER_ID, amount: 189, category: 'Food', date: daysAgo(6), paymentMethod: 'UPI', notes: 'Swiggy – Burger + fries', tags: ['swiggy'], isRecurring: false, createdAt: daysAgo(6) },
  { id: uid(), userId: DEMO_USER_ID, amount: 3200, category: 'Shopping', date: daysAgo(7), paymentMethod: 'Card', notes: 'Amazon – Wireless headphones', tags: ['amazon', 'electronics'], isRecurring: false, createdAt: daysAgo(7) },
  { id: uid(), userId: DEMO_USER_ID, amount: 120, category: 'Transport', date: daysAgo(7), paymentMethod: 'Cash', notes: 'Auto rickshaw', tags: ['auto'], isRecurring: false, createdAt: daysAgo(7) },
  { id: uid(), userId: DEMO_USER_ID, amount: 299, category: 'Entertainment', date: daysAgo(8), paymentMethod: 'UPI', notes: 'BookMyShow – Movie tickets', tags: ['bookmyshow', 'movies'], isRecurring: false, createdAt: daysAgo(8) },
  { id: uid(), userId: DEMO_USER_ID, amount: 750, category: 'Food', date: daysAgo(9), paymentMethod: 'Card', notes: 'Restaurant – birthday dinner', tags: ['restaurant', 'birthday'], isRecurring: false, createdAt: daysAgo(9) },
  { id: uid(), userId: DEMO_USER_ID, amount: 499, category: 'Shopping', date: daysAgo(10), paymentMethod: 'UPI', notes: 'Myntra – T-shirts', tags: ['myntra', 'clothes'], isRecurring: false, createdAt: daysAgo(10) },

  // ---- Previous Month ----
  { id: uid(), userId: DEMO_USER_ID, amount: 329, category: 'Food', date: monthDate(1, 28), paymentMethod: 'UPI', notes: 'Swiggy – Chinese', tags: ['swiggy'], isRecurring: false, createdAt: monthDate(1, 28) },
  { id: uid(), userId: DEMO_USER_ID, amount: 8000, category: 'Education', date: monthDate(1, 25), paymentMethod: 'NetBanking', notes: 'College fees – semester', tags: ['college', 'fees'], isRecurring: false, createdAt: monthDate(1, 25) },
  { id: uid(), userId: DEMO_USER_ID, amount: 199, category: 'Entertainment', date: monthDate(1, 20), paymentMethod: 'Card', notes: 'Netflix', tags: ['netflix'], isRecurring: true, recurringFrequency: 'monthly', createdAt: monthDate(1, 20) },
  { id: uid(), userId: DEMO_USER_ID, amount: 239, category: 'Bills', date: monthDate(1, 18), paymentMethod: 'UPI', notes: 'Jio Recharge', tags: ['jio'], isRecurring: true, recurringFrequency: 'monthly', createdAt: monthDate(1, 18) },
  { id: uid(), userId: DEMO_USER_ID, amount: 1850, category: 'Transport', date: monthDate(1, 15), paymentMethod: 'UPI', notes: 'Rapido monthly pass', tags: ['rapido'], isRecurring: false, createdAt: monthDate(1, 15) },
  { id: uid(), userId: DEMO_USER_ID, amount: 4599, category: 'Shopping', date: monthDate(1, 12), paymentMethod: 'Card', notes: 'Flipkart – shoes', tags: ['flipkart', 'shoes'], isRecurring: false, createdAt: monthDate(1, 12) },
  { id: uid(), userId: DEMO_USER_ID, amount: 520, category: 'Food', date: monthDate(1, 10), paymentMethod: 'UPI', notes: 'Zomato – biryani + dessert', tags: ['zomato'], isRecurring: false, createdAt: monthDate(1, 10) },
  { id: uid(), userId: DEMO_USER_ID, amount: 450, category: 'Health', date: monthDate(1, 8), paymentMethod: 'Cash', notes: 'Doctor consultation', tags: ['health', 'doctor'], isRecurring: false, createdAt: monthDate(1, 8) },
  { id: uid(), userId: DEMO_USER_ID, amount: 189, category: 'Food', date: monthDate(1, 5), paymentMethod: 'UPI', notes: 'Swiggy – sandwich', tags: ['swiggy'], isRecurring: false, createdAt: monthDate(1, 5) },
  { id: uid(), userId: DEMO_USER_ID, amount: 2200, category: 'Travel', date: monthDate(1, 3), paymentMethod: 'Card', notes: 'Train tickets – home visit', tags: ['travel', 'irctc'], isRecurring: false, createdAt: monthDate(1, 3) },

  // ---- 2 Months Ago ----
  { id: uid(), userId: DEMO_USER_ID, amount: 349, category: 'Food', date: monthDate(2, 27), paymentMethod: 'UPI', notes: 'Swiggy – chicken wings', tags: ['swiggy'], isRecurring: false, createdAt: monthDate(2, 27) },
  { id: uid(), userId: DEMO_USER_ID, amount: 199, category: 'Entertainment', date: monthDate(2, 22), paymentMethod: 'Card', notes: 'Netflix', tags: ['netflix'], isRecurring: true, recurringFrequency: 'monthly', createdAt: monthDate(2, 22) },
  { id: uid(), userId: DEMO_USER_ID, amount: 239, category: 'Bills', date: monthDate(2, 20), paymentMethod: 'UPI', notes: 'Jio Recharge', tags: ['jio'], isRecurring: true, recurringFrequency: 'monthly', createdAt: monthDate(2, 20) },
  { id: uid(), userId: DEMO_USER_ID, amount: 1200, category: 'Shopping', date: monthDate(2, 17), paymentMethod: 'UPI', notes: 'Nykaa – skincare', tags: ['nykaa'], isRecurring: false, createdAt: monthDate(2, 17) },
  { id: uid(), userId: DEMO_USER_ID, amount: 3500, category: 'Health', date: monthDate(2, 14), paymentMethod: 'NetBanking', notes: 'Annual health checkup', tags: ['health', 'checkup'], isRecurring: false, createdAt: monthDate(2, 14) },
  { id: uid(), userId: DEMO_USER_ID, amount: 680, category: 'Food', date: monthDate(2, 12), paymentMethod: 'Card', notes: 'Restaurant – friends outing', tags: ['restaurant'], isRecurring: false, createdAt: monthDate(2, 12) },
  { id: uid(), userId: DEMO_USER_ID, amount: 5000, category: 'Education', date: monthDate(2, 10), paymentMethod: 'NetBanking', notes: 'Workshop registration', tags: ['workshop', 'education'], isRecurring: false, createdAt: monthDate(2, 10) },
  { id: uid(), userId: DEMO_USER_ID, amount: 180, category: 'Transport', date: monthDate(2, 8), paymentMethod: 'UPI', notes: 'Uber – airport drop', tags: ['uber', 'airport'], isRecurring: false, createdAt: monthDate(2, 8) },
  { id: uid(), userId: DEMO_USER_ID, amount: 299, category: 'Entertainment', date: monthDate(2, 5), paymentMethod: 'Card', notes: 'Spotify + YouTube Premium combo', tags: ['spotify', 'youtube'], isRecurring: false, createdAt: monthDate(2, 5) },
  { id: uid(), userId: DEMO_USER_ID, amount: 410, category: 'Food', date: monthDate(2, 2), paymentMethod: 'UPI', notes: 'Swiggy – sushi (weekend treat)', tags: ['swiggy', 'sushi'], isRecurring: false, createdAt: monthDate(2, 2) },
];

export const DEMO_BUDGETS: Record<string, Budget> = {
  [currentMonth()]: {
    userId: DEMO_USER_ID,
    month: currentMonth(),
    totalLimit: 25000,
    categoryLimits: {
      Food: 5000, Transport: 2500, Shopping: 4000, Bills: 2000,
      Entertainment: 1500, Health: 2000, Education: 4000, Travel: 2000, Other: 1500,
    },
    rolloverUnused: false,
  },
  [prevMonth(1)]: {
    userId: DEMO_USER_ID,
    month: prevMonth(1),
    totalLimit: 25000,
    categoryLimits: {
      Food: 5000, Transport: 2500, Shopping: 4000, Bills: 2000,
      Entertainment: 1500, Health: 2000, Education: 4000, Travel: 2000, Other: 1500,
    },
    rolloverUnused: false,
  },
  [prevMonth(2)]: {
    userId: DEMO_USER_ID,
    month: prevMonth(2),
    totalLimit: 22000,
    categoryLimits: {
      Food: 4500, Transport: 2000, Shopping: 3500, Bills: 2000,
      Entertainment: 1500, Health: 2000, Education: 3000, Travel: 2000, Other: 1500,
    },
    rolloverUnused: false,
  },
};

export const DEMO_BILLS: Bill[] = [
  { id: 'bill_001', userId: DEMO_USER_ID, name: 'Room Rent', amount: 8000, dueDate: format(new Date(now.getFullYear(), now.getMonth(), 5), 'yyyy-MM-dd'), category: 'Bills', recurrence: 'monthly', reminderDays: 3, status: 'unpaid', linkedExpenseId: null, notes: 'Pay to landlord via bank transfer', createdAt: daysAgo(30) },
  { id: 'bill_002', userId: DEMO_USER_ID, name: 'Jio Broadband', amount: 799, dueDate: format(new Date(now.getFullYear(), now.getMonth(), 15), 'yyyy-MM-dd'), category: 'Bills', recurrence: 'monthly', reminderDays: 1, status: 'unpaid', linkedExpenseId: null, notes: 'Fiber plan 150 Mbps', createdAt: daysAgo(20) },
  { id: 'bill_003', userId: DEMO_USER_ID, name: 'Netflix', amount: 199, dueDate: format(new Date(now.getFullYear(), now.getMonth(), 20), 'yyyy-MM-dd'), category: 'Entertainment', recurrence: 'monthly', reminderDays: 0, status: 'paid', linkedExpenseId: 'demo_exp_5', notes: 'Mobile plan', createdAt: daysAgo(45) },
  { id: 'bill_004', userId: DEMO_USER_ID, name: 'Jio Mobile Recharge', amount: 239, dueDate: format(new Date(now.getFullYear(), now.getMonth(), 18), 'yyyy-MM-dd'), category: 'Bills', recurrence: 'monthly', reminderDays: 3, status: 'paid', linkedExpenseId: 'demo_exp_6', notes: '2GB/day 28 days plan', createdAt: daysAgo(30) },
  { id: 'bill_005', userId: DEMO_USER_ID, name: 'Health Insurance Premium', amount: 1200, dueDate: format(new Date(now.getFullYear(), now.getMonth() + 1, 1), 'yyyy-MM-dd'), category: 'Health', recurrence: 'monthly', reminderDays: 3, status: 'unpaid', linkedExpenseId: null, notes: 'Star Health – individual plan', createdAt: daysAgo(60) },
];

export const DEMO_GOALS: SavingsGoal[] = [
  { id: 'goal_001', userId: DEMO_USER_ID, name: 'New Laptop', targetAmount: 60000, currentAmount: 22000, deadline: format(new Date(now.getFullYear(), now.getMonth() + 4, 1), 'yyyy-MM-dd'), emoji: '💻', color: '#7C5CFF', createdAt: daysAgo(60) },
  { id: 'goal_002', userId: DEMO_USER_ID, name: 'Goa Trip', targetAmount: 15000, currentAmount: 8500, deadline: format(new Date(now.getFullYear(), now.getMonth() + 2, 1), 'yyyy-MM-dd'), emoji: '🏖️', color: '#22D3EE', createdAt: daysAgo(45) },
  { id: 'goal_003', userId: DEMO_USER_ID, name: 'Emergency Fund', targetAmount: 50000, currentAmount: 50000, deadline: undefined, emoji: '🛡️', color: '#34D399', createdAt: daysAgo(120), completedAt: daysAgo(10) },
];

export const DEMO_WISHLIST: WishlistItem[] = [
  { id: 'wish_001', userId: DEMO_USER_ID, name: 'Sony WH-1000XM5 Headphones', amount: 24990, category: 'Shopping', cooldownDurationHours: 48, cooldownExpiresAt: Date.now() + 30 * 3600 * 1000, status: 'waiting', createdAt: daysAgo(1) },
];

export const DEMO_ALERTS: Alert[] = [
  { id: 'alert_001', userId: DEMO_USER_ID, type: 'budget_80', severity: 'warning', message: "You've used 82% of your Shopping budget this month.", dismissed: false, categoryName: 'Shopping', threshold: 80, createdAt: daysAgo(2) },
  { id: 'alert_002', userId: DEMO_USER_ID, type: 'unusual_expense', severity: 'info', message: "Unusual large expense detected: ₹3,200 in Shopping – 2.1× your average.", dismissed: false, expenseId: 'demo_exp_12', createdAt: daysAgo(7) },
  { id: 'alert_003', userId: DEMO_USER_ID, type: 'bill_reminder', severity: 'warning', message: "Bill reminder: 'Room Rent' of ₹8,000 is due soon.", dismissed: false, billId: 'bill_001', createdAt: daysAgo(0) },
];

export const DEMO_SCORE_HISTORY: HealthScoreSnapshot[] = [
  { month: prevMonth(2), score: 62, factors: { budgetAdherence: { score: 18, max: 30, spent: 17615, limit: 22000 }, savingsProgress: { score: 12, max: 25, saved: 8500, target: 25000 }, spendingConsistency: { score: 14, max: 20, stdDev: 320, avg: 600 }, emergencyReserve: { score: 18, max: 25, reserve: 30000, target: 50000 } }, calculatedAt: monthDate(2, 28) },
  { month: prevMonth(1), score: 71, factors: { budgetAdherence: { score: 22, max: 30, spent: 19580, limit: 25000 }, savingsProgress: { score: 15, max: 25, saved: 8500, target: 25000 }, spendingConsistency: { score: 16, max: 20, stdDev: 290, avg: 650 }, emergencyReserve: { score: 18, max: 25, reserve: 30000, target: 50000 } }, calculatedAt: monthDate(1, 28) },
];

export const DEMO_SETTINGS: UserSettings = {
  monthlyIncome: 50000,
  hourlyWage: 250,
  savingsReserve: 5000,
  currency: 'INR',
  theme: 'dark',
  monthStartDate: 1,
  notificationPreferences: { inApp: true, email: false },
  customCategories: [],
};

export { DEMO_USER_ID };
