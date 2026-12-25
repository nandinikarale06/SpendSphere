import { create } from 'zustand';
import { dataService } from '@/services/dataService';
import { generateAlerts, currentMonthStr } from '@/utils/calculations';
import { DEFAULT_SETTINGS } from '@/constants';
import type {
  User, Expense, Budget, Bill, Alert, SavingsGoal,
  WishlistItem, HealthScoreSnapshot, UserSettings,
} from '@/types';

interface AppState {
  user: User | null;
  expenses: Expense[];
  budgets: Record<string, Budget>;
  bills: Bill[];
  alerts: Alert[];
  goals: SavingsGoal[];
  wishlist: WishlistItem[];
  healthScores: HealthScoreSnapshot[];
  settings: UserSettings;
  theme: 'dark' | 'light';
  isLoading: boolean;

  setUser: (user: User | null) => void;
  setTheme: (theme: 'dark' | 'light') => void;
  loadUserData: (userId: string) => void;
  refreshAlerts: () => void;

  addExpense: (expense: Expense) => void;
  updateExpense: (expense: Expense) => void;
  deleteExpense: (id: string) => void;

  saveBudget: (budget: Budget) => void;

  addBill: (bill: Bill) => void;
  updateBill: (bill: Bill) => void;
  deleteBill: (id: string) => void;

  dismissAlert: (id: string) => void;

  addGoal: (goal: SavingsGoal) => void;
  updateGoal: (goal: SavingsGoal) => void;
  deleteGoal: (id: string) => void;

  addWishlistItem: (item: WishlistItem) => void;
  updateWishlistItem: (item: WishlistItem) => void;
  deleteWishlistItem: (id: string) => void;

  saveSettings: (settings: UserSettings) => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  user: null,
  expenses: [],
  budgets: {},
  bills: [],
  alerts: [],
  goals: [],
  wishlist: [],
  healthScores: [],
  settings: DEFAULT_SETTINGS,
  theme: 'dark',
  isLoading: false,

  setUser: (user) => set({ user }),

  setTheme: (theme) => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
      document.documentElement.classList.remove('light');
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.classList.add('light');
    }
    set({ theme });
    const { user, settings } = get();
    if (user) {
      const updated = { ...settings, theme };
      dataService.saveSettings(user.id, updated);
      set({ settings: updated });
    }
  },

  loadUserData: (userId: string) => {
    set({ isLoading: true });
    try {
      const expenses = dataService.getExpenses(userId);
      const budgets = dataService.getBudgets(userId);
      const bills = dataService.getBills(userId);
      const alerts = dataService.getAlerts(userId);
      const goals = dataService.getGoals(userId);
      const wishlist = dataService.getWishlist(userId);
      const healthScores = dataService.getHealthScores(userId);
      const settings = dataService.getSettings(userId);
      const theme = settings.theme ?? 'dark';

      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
        document.documentElement.classList.remove('light');
      } else {
        document.documentElement.classList.remove('dark');
        document.documentElement.classList.add('light');
      }

      const month = currentMonthStr();
      const currentBudget = budgets[month] ?? null;
      const newAlerts = generateAlerts(expenses, currentBudget, bills, alerts);
      if (newAlerts.length > 0) {
        dataService.addAlerts(userId, newAlerts);
      }

      set({
        expenses,
        budgets,
        bills,
        alerts: [...newAlerts.map(a => ({ ...a, userId })), ...alerts],
        goals,
        wishlist,
        healthScores,
        settings,
        theme,
        isLoading: false,
      });
    } catch (err) {
      console.error('Failed to load user data:', err);
      set({ isLoading: false });
    }
  },

  refreshAlerts: () => {
    const { user, expenses, budgets, bills, alerts } = get();
    if (!user) return;
    const month = currentMonthStr();
    const currentBudget = budgets[month] ?? null;
    const newAlerts = generateAlerts(expenses, currentBudget, bills, alerts);
    if (newAlerts.length > 0) {
      dataService.addAlerts(user.id, newAlerts);
      set({ alerts: [...newAlerts.map(a => ({ ...a, userId: user.id })), ...alerts] });
    }
  },

  addExpense: (expense) => {
    const { user } = get();
    if (!user) return;
    dataService.addExpense(user.id, expense);
    set(s => ({ expenses: [expense, ...s.expenses] }));
    get().refreshAlerts();
  },

  updateExpense: (expense) => {
    const { user } = get();
    if (!user) return;
    dataService.updateExpense(user.id, expense);
    set(s => ({ expenses: s.expenses.map(e => e.id === expense.id ? expense : e) }));
    get().refreshAlerts();
  },

  deleteExpense: (id) => {
    const { user } = get();
    if (!user) return;
    dataService.deleteExpense(user.id, id);
    set(s => ({ expenses: s.expenses.filter(e => e.id !== id) }));
  },

  saveBudget: (budget) => {
    const { user } = get();
    if (!user) return;
    dataService.saveBudget(user.id, budget);
    set(s => ({ budgets: { ...s.budgets, [budget.month]: budget } }));
    get().refreshAlerts();
  },

  addBill: (bill) => {
    const { user } = get();
    if (!user) return;
    dataService.addBill(user.id, bill);
    set(s => ({ bills: [bill, ...s.bills] }));
    get().refreshAlerts();
  },

  updateBill: (bill) => {
    const { user } = get();
    if (!user) return;
    dataService.updateBill(user.id, bill);
    set(s => ({ bills: s.bills.map(b => b.id === bill.id ? bill : b) }));
    get().refreshAlerts();
  },

  deleteBill: (id) => {
    const { user } = get();
    if (!user) return;
    dataService.deleteBill(user.id, id);
    set(s => ({ bills: s.bills.filter(b => b.id !== id) }));
  },

  dismissAlert: (id) => {
    const { user } = get();
    if (!user) return;
    dataService.dismissAlert(user.id, id);
    set(s => ({ alerts: s.alerts.map(a => a.id === id ? { ...a, dismissed: true } : a) }));
  },

  addGoal: (goal) => {
    const { user } = get();
    if (!user) return;
    dataService.addGoal(user.id, goal);
    set(s => ({ goals: [goal, ...s.goals] }));
  },

  updateGoal: (goal) => {
    const { user } = get();
    if (!user) return;
    dataService.updateGoal(user.id, goal);
    set(s => ({ goals: s.goals.map(g => g.id === goal.id ? goal : g) }));
  },

  deleteGoal: (id) => {
    const { user } = get();
    if (!user) return;
    dataService.deleteGoal(user.id, id);
    set(s => ({ goals: s.goals.filter(g => g.id !== id) }));
  },

  addWishlistItem: (item) => {
    const { user } = get();
    if (!user) return;
    dataService.addWishlistItem(user.id, item);
    set(s => ({ wishlist: [item, ...s.wishlist] }));
  },

  updateWishlistItem: (item) => {
    const { user } = get();
    if (!user) return;
    dataService.updateWishlistItem(user.id, item);
    set(s => ({ wishlist: s.wishlist.map(w => w.id === item.id ? item : w) }));
  },

  deleteWishlistItem: (id) => {
    const { user } = get();
    if (!user) return;
    dataService.deleteWishlistItem(user.id, id);
    set(s => ({ wishlist: s.wishlist.filter(w => w.id !== id) }));
  },

  saveSettings: (settings) => {
    const { user } = get();
    if (!user) return;
    dataService.saveSettings(user.id, settings);
    set({ settings });
    if (settings.theme) get().setTheme(settings.theme);
  },
}));
