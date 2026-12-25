// Unified Data Service – runs in client-side local mode by default (VITE_MODE=local)
import { localAdapter } from './localAdapter';

const MODE = import.meta.env.VITE_MODE ?? 'local';

// Stub preserved only to avoid breaking explicit VITE_MODE=aws builds; not used in live deployment.
const awsAdapter = {
  async signUp() { throw new Error('Cloud backend mode is disabled. Set VITE_MODE=local to use local mode.'); },
  async signIn() { throw new Error('Cloud backend mode is disabled. Set VITE_MODE=local to use local mode.'); },
  signOut() { throw new Error('Cloud backend mode is disabled.'); },
  getCurrentUser() { return null; },
  async changePassword() { throw new Error('Cloud backend mode is disabled.'); },
  async resetPassword() { throw new Error('Cloud backend mode is disabled.'); },
  updateProfile() { throw new Error('Cloud backend mode is disabled.'); },
  deleteAccount() { throw new Error('Cloud backend mode is disabled.'); },
  exportAllData() { throw new Error('Cloud backend mode is disabled.'); },
  getExpenses() { return []; },
  addExpense() { throw new Error('Cloud backend mode is disabled.'); },
  updateExpense() { throw new Error('Cloud backend mode is disabled.'); },
  deleteExpense() { throw new Error('Cloud backend mode is disabled.'); },
  getBudgets() { return {}; },
  getBudget() { return null; },
  saveBudget() { throw new Error('Cloud backend mode is disabled.'); },
  getBills() { return []; },
  addBill() { throw new Error('Cloud backend mode is disabled.'); },
  updateBill() { throw new Error('Cloud backend mode is disabled.'); },
  deleteBill() { throw new Error('Cloud backend mode is disabled.'); },
  getAlerts() { return []; },
  saveAlerts() { throw new Error('Cloud backend mode is disabled.'); },
  dismissAlert() { throw new Error('Cloud backend mode is disabled.'); },
  addAlerts() { throw new Error('Cloud backend mode is disabled.'); },
  getGoals() { return []; },
  addGoal() { throw new Error('Cloud backend mode is disabled.'); },
  updateGoal() { throw new Error('Cloud backend mode is disabled.'); },
  deleteGoal() { throw new Error('Cloud backend mode is disabled.'); },
  getWishlist() { return []; },
  addWishlistItem() { throw new Error('Cloud backend mode is disabled.'); },
  updateWishlistItem() { throw new Error('Cloud backend mode is disabled.'); },
  deleteWishlistItem() { throw new Error('Cloud backend mode is disabled.'); },
  getHealthScores() { return []; },
  saveHealthScore() { throw new Error('Cloud backend mode is disabled.'); },
  getSettings() { return { monthlyIncome:0, hourlyWage:0, savingsReserve:0, currency:'INR' as const, theme:'dark' as const, monthStartDate:1, notificationPreferences:{inApp:true,email:false}, customCategories:[] }; },
  saveSettings() { throw new Error('Cloud backend mode is disabled.'); },
};

export const dataService = MODE === 'aws' ? awsAdapter as typeof localAdapter : localAdapter;
