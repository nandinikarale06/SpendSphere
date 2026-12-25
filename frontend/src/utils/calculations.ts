// ============================================================
// Business Logic Utilities – deterministic, explainable calculations
// ============================================================
import { format, getDaysInMonth, getDate, startOfMonth, endOfMonth, parseISO, differenceInDays, isWithinInterval } from 'date-fns';
import type {
  Expense, Budget, Bill, SavingsGoal, UserSettings,
  SafeToSpendBreakdown, SimulatorResult, ForecastData,
  ForecastScenario, HealthScoreFactors, HealthScoreSnapshot, Category,
  Alert, AlertType, WishlistItem,
} from '@/types';

// ─── Currency helpers ─────────────────────────────────────────────────────────
export function formatCurrency(amount: number, symbol = '₹'): string {
  return `${symbol}${Math.abs(amount).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

// ─── Current month helpers ────────────────────────────────────────────────────
export function currentMonthStr(): string {
  return format(new Date(), 'yyyy-MM');
}

export function getMonthExpenses(expenses: Expense[], month: string): Expense[] {
  return expenses.filter(e => e.date.startsWith(month));
}

export function getTotalSpent(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.amount, 0);
}

export function getSpentByCategory(expenses: Expense[]): Partial<Record<Category, number>> {
  const result: Partial<Record<Category, number>> = {};
  for (const e of expenses) {
    result[e.category] = (result[e.category] || 0) + e.amount;
  }
  return result;
}

// ─── Safe-To-Spend (BUILD 1) ──────────────────────────────────────────────────
/**
 * safeToSpend = monthlyBudget − spentSoFar − unpaidBillsDueThisMonth − savingsReserve
 * Paid bills (or bills linked to already-counted expenses) are never double-counted.
 */
export function calculateSafeToSpend(
  budget: Budget | null,
  expenses: Expense[],
  bills: Bill[],
  settings: UserSettings,
  referenceDate: Date = new Date()
): SafeToSpendBreakdown {
  const month = format(referenceDate, 'yyyy-MM');
  const monthExpenses = getMonthExpenses(expenses, month);
  const spentSoFar = getTotalSpent(monthExpenses);
  const monthlyBudget = budget?.totalLimit ?? 0;

  const monthEnd = endOfMonth(referenceDate);

  // Sum unpaid bills due before or on month end – skip already-paid or linked expenses
  const linkedExpenseIds = new Set(monthExpenses.map(e => e.id));
  const unpaidBillsTotal = bills
    .filter(b => {
      if (b.status === 'paid') return false;
      if (b.linkedExpenseId && linkedExpenseIds.has(b.linkedExpenseId)) return false;
      const due = parseISO(b.dueDate);
      return due <= monthEnd;
    })
    .reduce((sum, b) => sum + b.amount, 0);

  const savingsReserve = settings.savingsReserve ?? 0;
  const safeToSpend = monthlyBudget - spentSoFar - unpaidBillsTotal - savingsReserve;

  return {
    monthlyBudget,
    spentSoFar,
    unpaidBillsDueThisMonth: unpaidBillsTotal,
    savingsReserve,
    safeToSpend,
    isShortfall: safeToSpend < 0,
  };
}

// ─── Orb Metrics ─────────────────────────────────────────────────────────────
export function getOrbMetrics(budget: Budget | null, expenses: Expense[], bills: Bill[], settings: UserSettings) {
  const today = new Date();
  const daysInMonth = getDaysInMonth(today);
  const dayOfMonth = getDate(today);
  const daysLeft = daysInMonth - dayOfMonth + 1;
  const month = format(today, 'yyyy-MM');
  const monthExpenses = getMonthExpenses(expenses, month);
  const totalSpent = getTotalSpent(monthExpenses);
  const totalLimit = budget?.totalLimit ?? 0;
  const remaining = totalLimit - totalSpent;
  const pctSpent = totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0;
  const safeBreakdown = calculateSafeToSpend(budget, expenses, bills, settings, today);
  const safeDaily = daysLeft > 0 ? safeBreakdown.safeToSpend / daysLeft : 0;

  return { totalSpent, totalLimit, remaining, pctSpent, daysLeft, daysInMonth, safeDaily, safeToSpend: safeBreakdown.safeToSpend };
}

// ─── Simulator – "Can I Afford This?" (BUILD 1 extended) ─────────────────────
export function runSimulator(
  itemAmount: number,
  itemCategory: Category,
  budget: Budget | null,
  expenses: Expense[],
  bills: Bill[],
  settings: UserSettings,
): SimulatorResult {
  const today = new Date();
  const daysInMonth = getDaysInMonth(today);
  const dayOfMonth = getDate(today);
  const daysLeft = daysInMonth - dayOfMonth + 1;

  const safeBreakdown = calculateSafeToSpend(budget, expenses, bills, settings, today);
  const { safeToSpend, unpaidBillsDueThisMonth } = safeBreakdown;

  const remainingAfter = safeToSpend - itemAmount;
  const safeDailyAfter = daysLeft > 0 ? remainingAfter / daysLeft : 0;

  // Category budget check
  const categoryLimit = budget?.categoryLimits?.[itemCategory];
  const month = format(today, 'yyyy-MM');
  const spentByCategory = getSpentByCategory(getMonthExpenses(expenses, month));
  const categorySpent = spentByCategory[itemCategory] ?? 0;
  const categoryRemaining = categoryLimit ? categoryLimit - categorySpent : Infinity;
  const categoryOverBy = categoryLimit ? Math.max(0, itemAmount - categoryRemaining) : 0;

  const totalOverBy = Math.max(0, itemAmount - safeToSpend);
  const exceedsReservedBills = itemAmount > (safeToSpend + unpaidBillsDueThisMonth) && unpaidBillsDueThisMonth > 0;

  let verdict: SimulatorResult['verdict'];
  if (itemAmount <= safeToSpend && categoryOverBy === 0) {
    verdict = 'safe';
  } else if (itemAmount <= (budget?.totalLimit ?? 0) - getTotalSpent(getMonthExpenses(expenses, month)) && categoryOverBy > 0) {
    verdict = 'risky';
  } else {
    verdict = 'not_recommended';
  }

  // Smart suggestion
  let suggestion = '';
  if (verdict === 'safe') {
    suggestion = `You can afford this! You'll still have ${formatCurrency(remainingAfter)} safe to spend.`;
  } else if (verdict === 'risky') {
    const waitDays = Math.ceil(categoryOverBy / Math.max(1, safeToSpend / daysLeft));
    suggestion = `Wait ${waitDays} day(s) or reduce ${itemCategory} spending by ${formatCurrency(categoryOverBy)} this month.`;
  } else {
    const overDays = daysLeft > 0 ? Math.ceil(totalOverBy / Math.max(1, safeToSpend / daysLeft)) : 99;
    suggestion = `This overshoots your safe spend by ${formatCurrency(totalOverBy)} – roughly ${overDays} day(s) of spending.`;
  }

  // Work-hours tag
  const hoursOfWork = settings.hourlyWage > 0 ? itemAmount / settings.hourlyWage : undefined;
  const percentOfSafeToSpend = safeToSpend > 0 ? (itemAmount / safeToSpend) * 100 : undefined;

  return {
    verdict,
    remainingAfter,
    safeDailyAfter,
    categoryOverBy: categoryOverBy > 0 ? categoryOverBy : undefined,
    totalOverBy: totalOverBy > 0 ? totalOverBy : undefined,
    categoryName: itemCategory,
    exceedsReservedBills,
    suggestion,
    hoursOfWork,
    percentOfSafeToSpend,
  };
}

// ─── Forecast (BUILD 2) ───────────────────────────────────────────────────────
export function calculateForecast(
  expenses: Expense[],
  budget: Budget | null,
  bills: Bill[],
  referenceDate: Date = new Date()
): ForecastData {
  const month = format(referenceDate, 'yyyy-MM');
  const daysInMonth = getDaysInMonth(referenceDate);
  const dayOfMonth = getDate(referenceDate);
  const daysLeft = daysInMonth - dayOfMonth;
  const monthExpenses = getMonthExpenses(expenses, month);
  const spentSoFar = getTotalSpent(monthExpenses);
  const budgetLimit = budget?.totalLimit ?? 0;

  // Daily spend amounts for this month
  const dailyMap: Record<string, number> = {};
  for (const e of monthExpenses) {
    const day = e.date.slice(0, 10);
    dailyMap[day] = (dailyMap[day] || 0) + e.amount;
  }
  const dailyAmounts = Object.values(dailyMap);
  const dataPoints = dailyAmounts.length;

  const avgDailySpend = dataPoints > 0 ? dailyAmounts.reduce((a, b) => a + b, 0) / dataPoints : 0;

  // Recent 7-day average
  const recentExpenses = monthExpenses.filter(e => {
    const d = parseISO(e.date);
    return differenceInDays(referenceDate, d) <= 7;
  });
  const recentDailyMap: Record<string, number> = {};
  for (const e of recentExpenses) {
    const day = e.date.slice(0, 10);
    recentDailyMap[day] = (recentDailyMap[day] || 0) + e.amount;
  }
  const recentAmounts = Object.values(recentDailyMap);
  const recentAvgDailySpend = recentAmounts.length > 0
    ? recentAmounts.reduce((a, b) => a + b, 0) / recentAmounts.length
    : avgDailySpend;

  // Std deviation
  const mean = avgDailySpend;
  const stdDev = dataPoints > 1
    ? Math.sqrt(dailyAmounts.reduce((sum, v) => sum + Math.pow(v - mean, 2), 0) / (dataPoints - 1))
    : mean * 0.3;

  // Blended daily rate: 60% recent, 40% historical
  const blendedRate = recentAmounts.length >= 3
    ? 0.6 * recentAvgDailySpend + 0.4 * avgDailySpend
    : avgDailySpend;

  // Unpaid bills due this month
  const monthEnd = endOfMonth(referenceDate);
  const unpaidBillsTotal = bills
    .filter(b => b.status === 'unpaid' && parseISO(b.dueDate) <= monthEnd)
    .reduce((sum, b) => sum + b.amount, 0);

  const makeScenario = (rate: number, label: ForecastScenario['label']): ForecastScenario => {
    const projected = spentSoFar + rate * daysLeft + unpaidBillsTotal;
    const projectedRemaining = budgetLimit - projected;
    const exceedsBudget = budgetLimit > 0 && projected > budgetLimit;
    let exceedDate: string | undefined;
    if (exceedsBudget && rate > 0) {
      const daysToExceed = Math.max(0, (budgetLimit - spentSoFar - unpaidBillsTotal) / rate);
      const exDate = new Date(referenceDate);
      exDate.setDate(exDate.getDate() + Math.ceil(daysToExceed));
      exceedDate = format(exDate, 'MMM d');
    }
    return { label, projectedTotal: projected, projectedRemaining, exceedsBudget, exceedDate };
  };

  const confidence: ForecastData['confidence'] = dataPoints < 7 ? 'Low' : dataPoints < 14 ? 'Medium' : 'High';

  return {
    month,
    spentSoFar,
    budget: budgetLimit,
    daysLeft,
    daysInMonth,
    avgDailySpend,
    recentAvgDailySpend,
    stdDevDailySpend: stdDev,
    unpaidBillsTotal,
    scenarios: [
      makeScenario(Math.max(0, blendedRate - stdDev), 'Conservative'),
      makeScenario(blendedRate, 'Expected'),
      makeScenario(blendedRate + stdDev, 'High'),
    ],
    confidence,
    dataPointsUsed: dataPoints,
  };
}

// ─── Health Score (BUILD 3) ───────────────────────────────────────────────────
/**
 * Score 0–100, reweighted transparently when data is missing.
 * Disclaimer: Educational indicator only, not a credit score.
 */
export function calculateHealthScore(
  expenses: Expense[],
  budget: Budget | null,
  goals: SavingsGoal[],
  settings: UserSettings,
  referenceDate: Date = new Date()
): { score: number; factors: HealthScoreFactors } {
  const month = format(referenceDate, 'yyyy-MM');
  const monthExpenses = getMonthExpenses(expenses, month);
  const totalSpent = getTotalSpent(monthExpenses);
  const budgetLimit = budget?.totalLimit ?? 0;

  // 1. Budget adherence (max 30)
  let adherenceScore = 0;
  if (budgetLimit > 0) {
    const usedPct = totalSpent / budgetLimit;
    if (usedPct <= 0.7) adherenceScore = 30;
    else if (usedPct <= 0.85) adherenceScore = 22;
    else if (usedPct <= 1.0) adherenceScore = 12;
    else adherenceScore = 0;
  }

  // 2. Savings progress (max 25)
  const activeGoals = goals.filter(g => !g.completedAt);
  const totalTarget = activeGoals.reduce((s, g) => s + g.targetAmount, 0);
  const totalSaved = activeGoals.reduce((s, g) => s + g.currentAmount, 0);
  let savingsScore = 0;
  if (totalTarget > 0) {
    savingsScore = Math.min(25, Math.round((totalSaved / totalTarget) * 25));
  } else if (goals.some(g => g.completedAt)) {
    savingsScore = 20; // completed goals = good
  }

  // 3. Spending consistency (max 20)
  const dailyMap: Record<string, number> = {};
  for (const e of monthExpenses) {
    const day = e.date.slice(0, 10);
    dailyMap[day] = (dailyMap[day] || 0) + e.amount;
  }
  const dailyAmounts = Object.values(dailyMap);
  const avg = dailyAmounts.length > 0 ? dailyAmounts.reduce((a, b) => a + b, 0) / dailyAmounts.length : 0;
  const stdDev = dailyAmounts.length > 1
    ? Math.sqrt(dailyAmounts.reduce((s, v) => s + Math.pow(v - avg, 2), 0) / dailyAmounts.length)
    : avg;
  const cv = avg > 0 ? stdDev / avg : 1; // coefficient of variation
  let consistencyScore = 0;
  if (dailyAmounts.length >= 7) {
    if (cv <= 0.3) consistencyScore = 20;
    else if (cv <= 0.5) consistencyScore = 15;
    else if (cv <= 0.8) consistencyScore = 8;
    else consistencyScore = 3;
  }

  // 4. Emergency reserve (max 25)
  const emergencyTarget = (settings.monthlyIncome || budgetLimit) * 3; // 3 months income
  const emergencyReserve = settings.savingsReserve * 12; // rough proxy
  let emergencyScore = 0;
  if (emergencyTarget > 0) {
    emergencyScore = Math.min(25, Math.round((emergencyReserve / emergencyTarget) * 25));
  }

  const score = Math.min(100, adherenceScore + savingsScore + consistencyScore + emergencyScore);

  return {
    score,
    factors: {
      budgetAdherence: { score: adherenceScore, max: 30, spent: totalSpent, limit: budgetLimit },
      savingsProgress: { score: savingsScore, max: 25, saved: totalSaved, target: totalTarget },
      spendingConsistency: { score: consistencyScore, max: 20, stdDev, avg },
      emergencyReserve: { score: emergencyScore, max: 25, reserve: emergencyReserve, target: emergencyTarget },
    },
  };
}

// ─── Alert generation ─────────────────────────────────────────────────────────
export function generateAlerts(
  expenses: Expense[],
  budget: Budget | null,
  bills: Bill[],
  existingAlerts: Alert[],
  referenceDate: Date = new Date()
): Alert[] {
  const newAlerts: Alert[] = [];
  const month = format(referenceDate, 'yyyy-MM');
  const monthExpenses = getMonthExpenses(expenses, month);
  const totalSpent = getTotalSpent(monthExpenses);
  const budgetLimit = budget?.totalLimit ?? 0;
  const spentByCategory = getSpentByCategory(monthExpenses);

  const alreadyHas = (type: string, extra?: string) =>
    existingAlerts.some(a => !a.dismissed && a.type === type && (!extra || a.categoryName === extra || a.billId === extra));

  // Overall budget thresholds
  if (budgetLimit > 0) {
    const pct = (totalSpent / budgetLimit) * 100;
    for (const threshold of [50, 80, 100] as const) {
      if (pct >= threshold && !alreadyHas(`budget_${threshold}`)) {
        newAlerts.push({
          id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
          userId: '',
          type: `budget_${threshold}` as AlertType,
          severity: threshold === 100 ? 'danger' : threshold === 80 ? 'warning' : 'info',
          message: `You've used ${Math.round(pct)}% of your monthly budget (${formatCurrency(totalSpent)} / ${formatCurrency(budgetLimit)}).`,
          dismissed: false,
          threshold,
          createdAt: new Date().toISOString(),
        });
      }
    }
  }

  // Category budget thresholds
  if (budget?.categoryLimits) {
    for (const [cat, limit] of Object.entries(budget.categoryLimits)) {
      const numLimit = Number(limit || 0);
      if (numLimit <= 0) continue;
      const spent = spentByCategory[cat as Category] ?? 0;
      const pct = (spent / numLimit) * 100;
      if (pct >= 80 && !alreadyHas('category_budget', cat)) {
        newAlerts.push({
          id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
          userId: '',
          type: 'category_budget',
          severity: pct >= 100 ? 'danger' : 'warning',
          message: `${cat} budget: ${Math.round(pct)}% used (${formatCurrency(spent)} / ${formatCurrency(numLimit)}).`,
          dismissed: false,
          categoryName: cat,
          createdAt: new Date().toISOString(),
        });
      }
    }
  }

  // Unusual large expense – > 2.5× category average
  const categoryExpenses: Partial<Record<Category, number[]>> = {};
  for (const e of expenses) {
    if (!categoryExpenses[e.category]) categoryExpenses[e.category] = [];
    categoryExpenses[e.category]!.push(e.amount);
  }
  for (const e of monthExpenses.slice(-5)) {
    const amounts = categoryExpenses[e.category] || [];
    if (amounts.length < 3) continue;
    const avg = amounts.reduce((a, b) => a + b, 0) / amounts.length;
    if (e.amount > avg * 2.5 && !alreadyHas('unusual_expense', e.id)) {
      newAlerts.push({
        id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        userId: '',
        type: 'unusual_expense',
        severity: 'info',
        message: `Unusual expense: ${formatCurrency(e.amount)} in ${e.category} – ${(e.amount / avg).toFixed(1)}× your average.`,
        dismissed: false,
        expenseId: e.id,
        createdAt: new Date().toISOString(),
      });
    }
  }

  // Bill reminders
  const today = referenceDate;
  for (const bill of bills.filter(b => b.status === 'unpaid')) {
    const due = parseISO(bill.dueDate);
    const daysUntil = differenceInDays(due, today);
    if (daysUntil <= bill.reminderDays && daysUntil >= 0 && !alreadyHas('bill_reminder', bill.id)) {
      newAlerts.push({
        id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        userId: '',
        type: 'bill_reminder',
        severity: daysUntil === 0 ? 'danger' : 'warning',
        message: `Bill "${bill.name}" of ${formatCurrency(bill.amount)} is ${daysUntil === 0 ? 'due today' : `due in ${daysUntil} day(s)`}.`,
        dismissed: false,
        billId: bill.id,
        createdAt: new Date().toISOString(),
      });
    }
    if (daysUntil < 0 && !alreadyHas('bill_overdue', bill.id)) {
      newAlerts.push({
        id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        userId: '',
        type: 'bill_overdue',
        severity: 'danger',
        message: `Overdue bill: "${bill.name}" of ${formatCurrency(bill.amount)} was due on ${format(due, 'MMM d')}.`,
        dismissed: false,
        billId: bill.id,
        createdAt: new Date().toISOString(),
      });
    }
  }

  return newAlerts;
}

// ─── Cooldown helpers (BUILD 4) ───────────────────────────────────────────────
export function isCooldownExpired(item: WishlistItem): boolean {
  return Date.now() >= item.cooldownExpiresAt;
}

export function cooldownRemainingMs(item: WishlistItem): number {
  return Math.max(0, item.cooldownExpiresAt - Date.now());
}

export function hoursOfWork(amount: number, hourlyWage: number): number | null {
  if (hourlyWage <= 0) return null;
  return Math.round((amount / hourlyWage) * 10) / 10;
}

// ─── Streaks ──────────────────────────────────────────────────────────────────
export function getSpendingStreak(expenses: Expense[], budget: Budget | null): number {
  if (!budget?.totalLimit) return 0;
  const today = new Date();
  let streak = 0;
  for (let d = 0; d < 30; d++) {
    const date = new Date(today);
    date.setDate(today.getDate() - d);
    const dayStr = format(date, 'yyyy-MM-dd');
    const daySpend = expenses
      .filter(e => e.date.startsWith(dayStr))
      .reduce((s, e) => s + e.amount, 0);
    const safeDaily = budget.totalLimit / getDaysInMonth(today);
    if (daySpend <= safeDaily) streak++;
    else break;
  }
  return streak;
}
