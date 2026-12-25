// ============================================================
// Local Mode Data Adapter – localStorage + simulated auth
// No AWS required: VITE_MODE=local
// ============================================================
import type {
  Expense, Budget, Bill, Alert, SavingsGoal, WishlistItem,
  HealthScoreSnapshot, UserSettings, User,
} from '@/types';
import {
  DEMO_EXPENSES, DEMO_BUDGETS, DEMO_BILLS, DEMO_GOALS,
  DEMO_WISHLIST, DEMO_ALERTS, DEMO_SCORE_HISTORY, DEMO_SETTINGS, DEMO_USER_ID,
} from '@/data/demoData';
import { generateAlerts } from '@/utils/calculations';
import { format } from 'date-fns';

// ─── Storage keys ─────────────────────────────────────────────────────────────
const K = {
  users: 'ss_users',
  currentUser: 'ss_current_user',
  expenses: (uid: string) => `ss_expenses_${uid}`,
  budgets: (uid: string) => `ss_budgets_${uid}`,
  bills: (uid: string) => `ss_bills_${uid}`,
  alerts: (uid: string) => `ss_alerts_${uid}`,
  goals: (uid: string) => `ss_goals_${uid}`,
  wishlist: (uid: string) => `ss_wishlist_${uid}`,
  scores: (uid: string) => `ss_scores_${uid}`,
  settings: (uid: string) => `ss_settings_${uid}`,
};

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch { return fallback; }
}

function save<T>(key: string, data: T) {
  localStorage.setItem(key, JSON.stringify(data));
}

// ─── Auth (SHA-256 + salt via Web Crypto) ─────────────────────────────────────
async function hashPassword(password: string, salt: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(salt + password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(hashBuffer)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function generateSalt(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(16)))
    .map(b => b.toString(16).padStart(2, '0')).join('');
}

// Initialise demo data for demo user if not already done
function initDemoUser() {
  const users = load<User[]>(K.users, []);
  if (!users.find(u => u.id === DEMO_USER_ID)) {
    const demoUser: User = {
      id: DEMO_USER_ID,
      email: 'demo@spendsphere.app',
      name: 'Demo User',
      createdAt: new Date().toISOString(),
      loginActivity: [],
    };
    save(K.users, [...users, demoUser]);
    save(K.expenses(DEMO_USER_ID), DEMO_EXPENSES);
    save(K.budgets(DEMO_USER_ID), DEMO_BUDGETS);
    save(K.bills(DEMO_USER_ID), DEMO_BILLS);
    save(K.goals(DEMO_USER_ID), DEMO_GOALS);
    save(K.wishlist(DEMO_USER_ID), DEMO_WISHLIST);
    save(K.alerts(DEMO_USER_ID), DEMO_ALERTS);
    save(K.scores(DEMO_USER_ID), DEMO_SCORE_HISTORY);
    save(K.settings(DEMO_USER_ID), DEMO_SETTINGS);
  }
}

// Auto-run on load
try {
  initDemoUser();
} catch (e) {
  // SSR or non-browser guard
}

// ─── Public API ───────────────────────────────────────────────────────────────
export const localAdapter = {
  // AUTH
  async signUp(email: string, password: string, name: string): Promise<User> {
    initDemoUser();
    const cleanEmail = (email || '').trim().toLowerCase();
    const users = load<User[]>(K.users, []);
    if (users.find(u => u.email.trim().toLowerCase() === cleanEmail)) {
      throw new Error('An account with this email already exists. Please sign in instead.');
    }
    const salt = generateSalt();
    const passwordHash = await hashPassword(password, salt);
    const user: User = {
      id: `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      email: cleanEmail,
      name: name.trim() || 'User',
      passwordHash,
      passwordSalt: salt,
      createdAt: new Date().toISOString(),
      loginActivity: [{ timestamp: new Date().toISOString(), device: navigator.userAgent.slice(0, 50), location: 'Local Session' }],
    };
    save(K.users, [...users, user]);
    // Initialise empty data
    save(K.expenses(user.id), []);
    save(K.budgets(user.id), {});
    save(K.bills(user.id), []);
    save(K.goals(user.id), []);
    save(K.wishlist(user.id), []);
    save(K.alerts(user.id), []);
    save(K.scores(user.id), []);
    save(K.settings(user.id), {
      monthlyIncome: 0, hourlyWage: 0, savingsReserve: 0,
      currency: 'INR', theme: 'dark', monthStartDate: 1,
      notificationPreferences: { inApp: true, email: false }, customCategories: [],
    });
    save(K.currentUser, user.id);
    return user;
  },

  async signIn(email: string, password?: string): Promise<User> {
    initDemoUser();
    const cleanEmail = (email || '').trim().toLowerCase();

    // Check if it's the demo account or any demo alias
    if (
      cleanEmail === 'demo@spendsphere.app' ||
      cleanEmail === 'demo' ||
      cleanEmail === 'demo@spendsphere.com' ||
      cleanEmail === 'demo@test.com' ||
      !cleanEmail
    ) {
      const demoUsers = load<User[]>(K.users, []);
      let demoUser = demoUsers.find(u => u.id === DEMO_USER_ID);
      if (!demoUser) {
        initDemoUser();
        demoUser = load<User[]>(K.users, []).find(u => u.id === DEMO_USER_ID);
      }
      if (demoUser) {
        save(K.currentUser, demoUser.id);
        return demoUser;
      }
    }

    const users = load<User[]>(K.users, []);
    let user = users.find(u => u.email.trim().toLowerCase() === cleanEmail);

    if (!user) {
      // In local mode: If user provided a password of at least 6 characters,
      // seamlessly auto-register them so they don't get stuck on "no account found"!
      if (password && password.length >= 6) {
        const namePart = cleanEmail.split('@')[0] || 'User';
        const formattedName = namePart.charAt(0).toUpperCase() + namePart.slice(1);
        return await this.signUp(cleanEmail, password, formattedName);
      }
      throw new Error(
        `No account found with email "${email}". If this is your first time, click "Sign up free" or "✨ Try Demo Account" below.`
      );
    }

    // Demo account uses no password check
    if (user.id === DEMO_USER_ID || !user.passwordHash) {
      save(K.currentUser, user.id);
      return user;
    }
    const hash = await hashPassword(password || '', user.passwordSalt!);
    if (hash !== user.passwordHash) {
      throw new Error('Incorrect password. Please try again or use the Demo Account.');
    }
    // Log activity
    const updated = {
      ...user,
      loginActivity: [
        ...(user.loginActivity || []),
        { timestamp: new Date().toISOString(), device: navigator.userAgent.slice(0, 50), location: 'Local Session' },
      ],
    };
    save(K.users, users.map(u => u.id === user.id ? updated : u));
    save(K.currentUser, user.id);
    return updated;
  },

  async resetPassword(email: string, newPassword: string): Promise<void> {
    initDemoUser();
    const cleanEmail = (email || '').trim().toLowerCase();
    const users = load<User[]>(K.users, []);
    const user = users.find(u => u.email.trim().toLowerCase() === cleanEmail);
    if (!user) {
      throw new Error(`No account found with email "${email}".`);
    }
    const salt = generateSalt();
    const newHash = await hashPassword(newPassword, salt);
    save(K.users, users.map(u => u.id === user.id ? { ...u, passwordHash: newHash, passwordSalt: salt } : u));
  },

  signOut() { localStorage.removeItem(K.currentUser); },

  getCurrentUser(): User | null {
    initDemoUser();
    const uid = load<string | null>(K.currentUser, null);
    if (!uid) return null;
    const users = load<User[]>(K.users, []);
    return users.find(u => u.id === uid) || null;
  },

  async changePassword(userId: string, oldPassword: string, newPassword: string): Promise<void> {
    const users = load<User[]>(K.users, []);
    const user = users.find(u => u.id === userId);
    if (!user || !user.passwordHash) throw new Error('Cannot change password for this account.');
    const oldHash = await hashPassword(oldPassword, user.passwordSalt!);
    if (oldHash !== user.passwordHash) throw new Error('Current password is incorrect.');
    const salt = generateSalt();
    const newHash = await hashPassword(newPassword, salt);
    save(K.users, users.map(u => u.id === userId ? { ...u, passwordHash: newHash, passwordSalt: salt } : u));
  },

  updateProfile(userId: string, updates: Partial<Pick<User, 'name' | 'email'>>) {
    const users = load<User[]>(K.users, []);
    save(K.users, users.map(u => u.id === userId ? { ...u, ...updates } : u));
  },

  deleteAccount(userId: string) {
    const users = load<User[]>(K.users, []);
    save(K.users, users.filter(u => u.id !== userId));
    [K.expenses, K.budgets, K.bills, K.goals, K.wishlist, K.alerts, K.scores, K.settings]
      .forEach(keyFn => localStorage.removeItem(keyFn(userId)));
    localStorage.removeItem(K.currentUser);
  },

  exportAllData(userId: string) {
    return {
      expenses: load(K.expenses(userId), []),
      budgets: load(K.budgets(userId), {}),
      bills: load(K.bills(userId), []),
      goals: load(K.goals(userId), []),
      wishlist: load(K.wishlist(userId), []),
      alerts: load(K.alerts(userId), []),
      healthScores: load(K.scores(userId), []),
      settings: load(K.settings(userId), {}),
    };
  },

  // EXPENSES
  getExpenses(userId: string): Expense[] { return load(K.expenses(userId), []); },
  addExpense(userId: string, expense: Expense): Expense {
    const list = this.getExpenses(userId);
    save(K.expenses(userId), [expense, ...list]);
    return expense;
  },
  updateExpense(userId: string, expense: Expense): Expense {
    const list = this.getExpenses(userId);
    save(K.expenses(userId), list.map(e => e.id === expense.id ? expense : e));
    return expense;
  },
  deleteExpense(userId: string, id: string) {
    save(K.expenses(userId), this.getExpenses(userId).filter(e => e.id !== id));
  },

  // BUDGETS
  getBudgets(userId: string): Record<string, Budget> { return load(K.budgets(userId), {}); },
  getBudget(userId: string, month: string): Budget | null {
    return this.getBudgets(userId)[month] ?? null;
  },
  saveBudget(userId: string, budget: Budget) {
    const budgets = this.getBudgets(userId);
    save(K.budgets(userId), { ...budgets, [budget.month]: budget });
  },

  // BILLS
  getBills(userId: string): Bill[] { return load(K.bills(userId), []); },
  addBill(userId: string, bill: Bill): Bill {
    const list = this.getBills(userId);
    save(K.bills(userId), [bill, ...list]);
    return bill;
  },
  updateBill(userId: string, bill: Bill): Bill {
    save(K.bills(userId), this.getBills(userId).map(b => b.id === bill.id ? bill : b));
    return bill;
  },
  deleteBill(userId: string, id: string) {
    save(K.bills(userId), this.getBills(userId).filter(b => b.id !== id));
  },

  // ALERTS
  getAlerts(userId: string): Alert[] { return load(K.alerts(userId), []); },
  saveAlerts(userId: string, alerts: Alert[]) { save(K.alerts(userId), alerts); },
  dismissAlert(userId: string, alertId: string) {
    const alerts = this.getAlerts(userId).map(a =>
      a.id === alertId ? { ...a, dismissed: true, dismissedAt: new Date().toISOString() } : a
    );
    save(K.alerts(userId), alerts);
  },
  addAlerts(userId: string, newAlerts: Alert[]) {
    if (newAlerts.length === 0) return;
    const existing = this.getAlerts(userId);
    const withUserId = newAlerts.map(a => ({ ...a, userId }));
    save(K.alerts(userId), [...withUserId, ...existing]);
  },

  // GOALS
  getGoals(userId: string): SavingsGoal[] { return load(K.goals(userId), []); },
  addGoal(userId: string, goal: SavingsGoal): SavingsGoal {
    save(K.goals(userId), [goal, ...this.getGoals(userId)]);
    return goal;
  },
  updateGoal(userId: string, goal: SavingsGoal): SavingsGoal {
    save(K.goals(userId), this.getGoals(userId).map(g => g.id === goal.id ? goal : g));
    return goal;
  },
  deleteGoal(userId: string, id: string) {
    save(K.goals(userId), this.getGoals(userId).filter(g => g.id !== id));
  },

  // WISHLIST
  getWishlist(userId: string): WishlistItem[] { return load(K.wishlist(userId), []); },
  addWishlistItem(userId: string, item: WishlistItem): WishlistItem {
    save(K.wishlist(userId), [item, ...this.getWishlist(userId)]);
    return item;
  },
  updateWishlistItem(userId: string, item: WishlistItem): WishlistItem {
    save(K.wishlist(userId), this.getWishlist(userId).map(w => w.id === item.id ? item : w));
    return item;
  },
  deleteWishlistItem(userId: string, id: string) {
    save(K.wishlist(userId), this.getWishlist(userId).filter(w => w.id !== id));
  },

  // HEALTH SCORES
  getHealthScores(userId: string): HealthScoreSnapshot[] { return load(K.scores(userId), []); },
  saveHealthScore(userId: string, snapshot: HealthScoreSnapshot) {
    const scores = this.getHealthScores(userId);
    const updated = scores.filter(s => s.month !== snapshot.month);
    save(K.scores(userId), [snapshot, ...updated]);
  },

  // SETTINGS
  getSettings(userId: string): UserSettings {
    return load(K.settings(userId), {
      monthlyIncome: 0, hourlyWage: 0, savingsReserve: 0,
      currency: 'INR', theme: 'dark', monthStartDate: 1,
      notificationPreferences: { inApp: true, email: false }, customCategories: [],
    });
  },
  saveSettings(userId: string, settings: UserSettings) {
    save(K.settings(userId), settings);
  },
};
