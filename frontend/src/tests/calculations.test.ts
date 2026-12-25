import { describe, it, expect } from 'vitest';
import {
  calculateSafeToSpend,
  calculateForecast,
  calculateHealthScore,
  isCooldownExpired,
  hoursOfWork,
} from '../utils/calculations';
import type { Expense, Budget, Bill, SavingsGoal, UserSettings, WishlistItem } from '../types';

describe('SpendSphere Calculation Engine Unit Tests', () => {
  const dummySettings: UserSettings = {
    monthlyIncome: 60000,
    hourlyWage: 300,
    savingsReserve: 5000,
    currency: 'INR',
    theme: 'dark',
    monthStartDate: 1,
    notificationPreferences: { inApp: true, email: false },
    customCategories: [],
  };

  const dummyBudget: Budget = {
    userId: 'u1',
    month: '2026-10',
    totalLimit: 30000,
    categoryLimits: { Food: 8000, Bills: 5000 },
    rolloverUnused: false,
  };

  // 1. Safe-To-Spend + Double-Counting Prevention
  describe('Safe-To-Spend & Double-Counting Prevention (Build 1)', () => {
    it('calculates safeToSpend correctly without bills', () => {
      const expenses: Expense[] = [
        {
          id: 'e1', userId: 'u1', amount: 4000, category: 'Food',
          date: '2026-10-05T10:00:00', paymentMethod: 'UPI', notes: 'Groceries',
          tags: [], isRecurring: false, createdAt: '2026-10-05T10:00:00',
        },
      ];
      // safeToSpend = 30000 (budget) - 4000 (spent) - 0 (bills) - 5000 (reserve) = 21000
      const res = calculateSafeToSpend(dummyBudget, expenses, [], dummySettings, new Date('2026-10-15'));
      expect(res.safeToSpend).toBe(21000);
      expect(res.isShortfall).toBe(false);
    });

    it('deducts unpaid bills due before month end and prevents double counting when paid or linked', () => {
      const bills: Bill[] = [
        {
          id: 'b1', userId: 'u1', name: 'Wifi', amount: 1000,
          dueDate: '2026-10-20', category: 'Bills', recurrence: 'monthly',
          reminderDays: 3, status: 'unpaid', linkedExpenseId: null, notes: '',
          createdAt: '2026-10-01',
        },
        {
          id: 'b2', userId: 'u1', name: 'Rent', amount: 8000,
          dueDate: '2026-10-05', category: 'Bills', recurrence: 'monthly',
          reminderDays: 3, status: 'paid', linkedExpenseId: 'e2', notes: '',
          createdAt: '2026-10-01',
        },
      ];

      const expenses: Expense[] = [
        {
          id: 'e1', userId: 'u1', amount: 2000, category: 'Food',
          date: '2026-10-05T10:00:00', paymentMethod: 'UPI', notes: '',
          tags: [], isRecurring: false, createdAt: '2026-10-05',
        },
        {
          id: 'e2', userId: 'u1', amount: 8000, category: 'Bills',
          date: '2026-10-05T10:00:00', paymentMethod: 'NetBanking', notes: 'Paid Rent',
          tags: [], isRecurring: false, billId: 'b2', createdAt: '2026-10-05',
        },
      ];

      // totalLimit = 30000
      // spentSoFar = 2000 + 8000 = 10000
      // unpaid bills = b1 (1000). b2 is paid and linked to e2, so NOT deducted again!
      // savingsReserve = 5000
      // safeToSpend = 30000 - 10000 - 1000 - 5000 = 14000
      const res = calculateSafeToSpend(dummyBudget, expenses, bills, dummySettings, new Date('2026-10-15'));
      expect(res.unpaidBillsDueThisMonth).toBe(1000);
      expect(res.spentSoFar).toBe(10000);
      expect(res.safeToSpend).toBe(14000);
    });

    it('flags shortfall if safeToSpend drops below 0', () => {
      const expenses: Expense[] = [
        {
          id: 'e1', userId: 'u1', amount: 28000, category: 'Food',
          date: '2026-10-10T10:00:00', paymentMethod: 'UPI', notes: '',
          tags: [], isRecurring: false, createdAt: '2026-10-10',
        },
      ];
      // safeToSpend = 30000 - 28000 - 0 - 5000 = -3000
      const res = calculateSafeToSpend(dummyBudget, expenses, [], dummySettings, new Date('2026-10-15'));
      expect(res.safeToSpend).toBe(-3000);
      expect(res.isShortfall).toBe(true);
    });
  });

  // 2. Forecast Scenarios (Build 2)
  describe('Forecast Scenarios & Velocity Projections (Build 2)', () => {
    it('produces Conservative, Expected, and High scenarios where Conservative <= Expected <= High', () => {
      const expenses: Expense[] = [
        { id: 'e1', userId: 'u1', amount: 500, category: 'Food', date: '2026-10-01T10:00:00', paymentMethod: 'UPI', notes: '', tags: [], isRecurring: false, createdAt: '' },
        { id: 'e2', userId: 'u1', amount: 800, category: 'Food', date: '2026-10-02T10:00:00', paymentMethod: 'UPI', notes: '', tags: [], isRecurring: false, createdAt: '' },
        { id: 'e3', userId: 'u1', amount: 600, category: 'Food', date: '2026-10-03T10:00:00', paymentMethod: 'UPI', notes: '', tags: [], isRecurring: false, createdAt: '' },
        { id: 'e4', userId: 'u1', amount: 700, category: 'Food', date: '2026-10-04T10:00:00', paymentMethod: 'UPI', notes: '', tags: [], isRecurring: false, createdAt: '' },
      ];

      const res = calculateForecast(expenses, dummyBudget, [], new Date('2026-10-10'));
      expect(res.scenarios).toHaveLength(3);

      const cons = res.scenarios.find(s => s.label === 'Conservative')!.projectedTotal;
      const exp = res.scenarios.find(s => s.label === 'Expected')!.projectedTotal;
      const high = res.scenarios.find(s => s.label === 'High')!.projectedTotal;

      expect(cons).toBeLessThanOrEqual(exp);
      expect(exp).toBeLessThanOrEqual(high);
    });

    it('assigns Low confidence when fewer than 7 days of spending history are available', () => {
      const expenses: Expense[] = [
        { id: 'e1', userId: 'u1', amount: 500, category: 'Food', date: '2026-10-01T10:00:00', paymentMethod: 'UPI', notes: '', tags: [], isRecurring: false, createdAt: '' },
      ];
      const res = calculateForecast(expenses, dummyBudget, [], new Date('2026-10-05'));
      expect(res.confidence).toBe('Low');
    });
  });

  // 3. Health Score (0/100 Boundaries & Missing Data Handling) (Build 3)
  describe('Health Score Calculation & Boundaries (Build 3)', () => {
    it('clamps score strictly between 0 and 100', () => {
      // Massive spending => should hit lower boundary
      const expenses: Expense[] = [
        { id: 'e1', userId: 'u1', amount: 100000, category: 'Food', date: '2026-10-01T10:00:00', paymentMethod: 'UPI', notes: '', tags: [], isRecurring: false, createdAt: '' },
      ];
      const res = calculateHealthScore(expenses, dummyBudget, [], { ...dummySettings, savingsReserve: 0 }, new Date('2026-10-10'));
      expect(res.score).toBeGreaterThanOrEqual(0);
      expect(res.score).toBeLessThanOrEqual(100);
    });

    it('handles zero or missing budget and goals gracefully without crashing or NaN', () => {
      const res = calculateHealthScore([], null, [], { ...dummySettings, monthlyIncome: 0, savingsReserve: 0 }, new Date('2026-10-10'));
      expect(isNaN(res.score)).toBe(false);
      expect(res.score).toBeGreaterThanOrEqual(0);
      expect(res.score).toBeLessThanOrEqual(100);
    });

    it('rewards perfect adherence and high emergency reserves', () => {
      const goals: SavingsGoal[] = [
        { id: 'g1', userId: 'u1', name: 'Car', targetAmount: 20000, currentAmount: 20000, emoji: '🚗', color: '#7C5CFF', createdAt: '', completedAt: '2026-10-01' },
      ];
      const res = calculateHealthScore([], dummyBudget, goals, { ...dummySettings, monthlyIncome: 20000, savingsReserve: 5000 }, new Date('2026-10-10'));
      expect(res.score).toBeGreaterThanOrEqual(70);
    });
  });

  // 4. Cooldown Expiry & Hours Conversion (Build 4)
  describe('Wishlist Cooldown & Work-Hours Tag (Build 4)', () => {
    it('detects when a wishlist cooling period has expired or remains active', () => {
      const activeItem: WishlistItem = {
        id: 'w1', userId: 'u1', name: 'Shoes', amount: 3000, category: 'Shopping',
        cooldownDurationHours: 48, cooldownExpiresAt: Date.now() + 50000, status: 'waiting', createdAt: '',
      };
      const expiredItem: WishlistItem = {
        id: 'w2', userId: 'u1', name: 'Watch', amount: 15000, category: 'Shopping',
        cooldownDurationHours: 24, cooldownExpiresAt: Date.now() - 50000, status: 'waiting', createdAt: '',
      };

      expect(isCooldownExpired(activeItem)).toBe(false);
      expect(isCooldownExpired(expiredItem)).toBe(true);
    });

    it('converts item amount to hours of work based on hourly wage', () => {
      expect(hoursOfWork(1500, 300)).toBe(5);
      expect(hoursOfWork(1200, 250)).toBe(4.8);
      expect(hoursOfWork(1000, 0)).toBeNull(); // zero wage returns null
    });
  });
});
