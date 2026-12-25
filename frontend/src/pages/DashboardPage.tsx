import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { format, subDays, getDaysInMonth, getDate } from 'date-fns';
import { TrendingUp, TrendingDown, Wallet, AlertTriangle, Flame, ChevronRight, Activity, Calendar, Sliders } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { AreaChart, Area, ResponsiveContainer, Tooltip } from 'recharts';
import BudgetOrb from '@/components/orb/BudgetOrb';
import AffordabilitySimulator from '@/components/orb/AffordabilitySimulator';
import CountUp from '@/components/ui/CountUp';
import { useAppStore } from '@/store/useAppStore';
import {
  getMonthExpenses,
  getTotalSpent,
  getSpentByCategory,
  getSpendingStreak,
  calculateSafeToSpend,
  calculateForecast,
  calculateHealthScore,
} from '@/utils/calculations';
import { CATEGORY_COLORS, CURRENCY_SYMBOLS } from '@/constants';
import type { Category, Expense } from '@/types';

export default function DashboardPage() {
  const { expenses, budgets, bills, settings, alerts, goals } = useAppStore();
  const navigate = useNavigate();
  const [simulatorAmount, setSimulatorAmount] = useState(0);
  const [showSimulator, setShowSimulator] = useState(false);
  const [filterCategory, setFilterCategory] = useState<Category | null>(null);

  // Time Slider: scrub through the month to see how the orb looked on past days
  const today = new Date();
  const currentDay = getDate(today);
  const [selectedDay, setSelectedDay] = useState(currentDay);

  const month = format(today, 'yyyy-MM');
  const budget = budgets[month] ?? null;

  // Filter expenses up to selected day for time slider replay
  const filteredByDay = useMemo(() => {
    return expenses.filter(e => {
      if (!e.date.startsWith(month)) return false;
      const d = parseInt(e.date.slice(8, 10), 10);
      return d <= selectedDay;
    });
  }, [expenses, month, selectedDay]);

  const monthExpenses = getMonthExpenses(expenses, month);
  const totalSpent = getTotalSpent(filteredByDay);
  const totalLimit = budget?.totalLimit ?? 0;
  const remaining = totalLimit - totalSpent;
  const spentByCategory = getSpentByCategory(filteredByDay);
  const biggestCategory = Object.entries(spentByCategory).sort((a, b) => (b[1] as number) - (a[1] as number))[0];
  const avgDailySpend = selectedDay > 0 ? totalSpent / selectedDay : 0;
  const streak = getSpendingStreak(expenses, budget);
  const sym = CURRENCY_SYMBOLS[settings.currency] ?? '₹';
  const activeAlerts = alerts.filter(a => !a.dismissed).slice(0, 3);

  // 7-day sparkline
  const sparkData = Array.from({ length: 7 }, (_, i) => {
    const dObj = subDays(today, 6 - i);
    const dateStr = format(dObj, 'yyyy-MM-dd');
    const daySpend = monthExpenses.filter(e => e.date.startsWith(dateStr)).reduce((s, e) => s + e.amount, 0);
    return { date: format(dObj, 'EEE'), amount: daySpend };
  });

  const safeBreakdown = calculateSafeToSpend(budget, filteredByDay, bills, settings, today);
  const forecast = calculateForecast(expenses, budget, bills, today);
  const health = calculateHealthScore(expenses, budget, goals, settings, today);

  const statCards = [
    {
      label: 'Total Spent',
      value: totalSpent,
      icon: Wallet,
      color: 'text-primary',
      containerStyle: 'bg-primary/15 border-primary/30 shadow-[0_0_12px_rgba(124,92,255,0.25)]',
      sub: `of ${sym}${totalLimit.toLocaleString('en-IN')} limit`,
    },
    {
      label: 'Safe-To-Spend',
      value: safeBreakdown.safeToSpend,
      icon: safeBreakdown.safeToSpend >= 0 ? TrendingDown : TrendingUp,
      color: safeBreakdown.safeToSpend >= 0 ? 'text-success' : 'text-danger',
      containerStyle: safeBreakdown.safeToSpend >= 0
        ? 'bg-success/15 border-success/30 shadow-[0_0_12px_rgba(52,211,153,0.25)]'
        : 'bg-danger/15 border-danger/30 shadow-[0_0_12px_rgba(251,113,133,0.25)]',
      sub: `${sym}${Math.max(0, safeBreakdown.safeToSpend / Math.max(1, getDaysInMonth(today) - selectedDay + 1)).toFixed(0)}/day remaining`,
    },
    {
      label: 'Top Category',
      value: biggestCategory?.[1] as number ?? 0,
      icon: TrendingUp,
      color: 'text-warning',
      containerStyle: 'bg-warning/15 border-warning/30 shadow-[0_0_12px_rgba(251,191,36,0.25)]',
      sub: biggestCategory ? `${biggestCategory[0]} (${sym}${(biggestCategory[1] as number).toLocaleString('en-IN')})` : 'None',
    },
    {
      label: 'Daily Average',
      value: avgDailySpend,
      icon: Activity,
      color: 'text-secondary',
      containerStyle: 'bg-secondary/15 border-secondary/30 shadow-[0_0_12px_rgba(34,211,238,0.25)]',
      sub: `Across ${selectedDay} days tracked`,
    },
  ];

  // List transactions
  const displayExpenses = filterCategory
    ? monthExpenses.filter(e => e.category === filterCategory)
    : monthExpenses;

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Financial Overview</h1>
          <p className="text-xs text-text-muted mt-1">
            {format(today, 'EEEE, d MMMM yyyy')} · Tracking month {format(today, 'MMMM yyyy')}
          </p>
        </div>
        <div className="flex items-center gap-3">
          {streak > 0 && (
            <div className="flex items-center gap-1.5 bg-success/10 border border-success/30 px-3 py-1.5 rounded-full text-xs font-semibold text-success">
              <Flame size={14} /> {streak}-day under-budget streak
            </div>
          )}
          <button
            onClick={() => navigate('/expenses')}
            className="btn-primary text-xs py-2 px-4"
          >
            + Add Expense
          </button>
        </div>
      </div>

      {/* Active Alerts Strip */}
      {activeAlerts.length > 0 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {activeAlerts.map(alert => (
            <button
              key={alert.id}
              onClick={() => navigate('/alerts')}
              className={`flex-shrink-0 flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-medium border backdrop-blur-md transition-all hover:scale-105 ${
                alert.severity === 'danger'
                  ? 'bg-danger/15 border-danger/40 text-danger shadow-[0_0_15px_rgba(251,113,133,0.25)]'
                  : alert.severity === 'warning'
                  ? 'bg-warning/15 border-warning/40 text-warning shadow-[0_0_15px_rgba(251,191,36,0.25)]'
                  : 'bg-secondary/15 border-secondary/40 text-secondary shadow-[0_0_15px_rgba(34,211,238,0.25)]'
              }`}
            >
              <AlertTriangle size={13} />
              <span className="truncate max-w-sm">{alert.message}</span>
            </button>
          ))}
        </div>
      )}

      {/* Main Grid: Budget Orb + Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Budget Orb & Time Slider */}
        <div className="lg:col-span-5 glass-card p-6 flex flex-col items-center">
          <div className="flex items-center justify-between w-full mb-3">
            <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">Living Budget Orb</span>
            <button
              onClick={() => setShowSimulator(v => !v)}
              className="text-xs text-secondary hover:underline flex items-center gap-1"
            >
              <Sliders size={12} /> {showSimulator ? 'Close Simulator' : 'Simulate Purchase'}
            </button>
          </div>

          <BudgetOrb
            simulatorAmount={simulatorAmount}
            onMoonClick={(cat) => setFilterCategory(f => f === cat ? null : cat)}
          />

          {/* Time Slider Replay Control */}
          <div className="w-full mt-6 pt-4 border-t border-border-card">
            <div className="flex items-center justify-between text-xs text-text-muted mb-2">
              <span className="flex items-center gap-1">
                <Calendar size={13} /> Month Replay Scrub
              </span>
              <span className="font-mono text-primary font-bold">
                Day {selectedDay} of {getDaysInMonth(today)} {selectedDay === currentDay ? '(Today)' : ''}
              </span>
            </div>
            <input
              type="range"
              min={1}
              max={currentDay}
              value={selectedDay}
              onChange={e => setSelectedDay(parseInt(e.target.value, 10))}
              className="w-full accent-primary cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-text-muted mt-1 font-mono">
              <span>Day 1</span>
              <span>Day {currentDay}</span>
            </div>
          </div>
        </div>

        {/* Right Column: Simulator OR Stat Cards + Mini Widgets */}
        <div className="lg:col-span-7 space-y-4">
          {showSimulator ? (
            <AffordabilitySimulator
              onSimulate={setSimulatorAmount}
              onClose={() => { setShowSimulator(false); setSimulatorAmount(0); }}
            />
          ) : (
            <>
              {/* 4 Stat Cards */}
              <div className="grid grid-cols-2 gap-3">
                {statCards.map((card, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className="stat-card"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs text-text-muted font-medium">{card.label}</span>
                      <div className={`w-7 h-7 rounded-lg flex items-center justify-center border ${card.containerStyle}`}>
                        <card.icon size={14} className={card.color} />
                      </div>
                    </div>
                    <p className={`font-mono text-xl font-bold ${card.color}`}>
                      <span className="text-sm">{sym}</span>
                      <CountUp to={card.value} duration={0.8} />
                    </p>
                    <p className="text-[11px] text-text-muted mt-1 truncate">{card.sub}</p>
                  </motion.div>
                ))}
              </div>

              {/* 2 Mini Intelligence Cards: Mini Forecast + Mini Health Score */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Mini Forecast Widget */}
                <div
                  onClick={() => navigate('/forecast')}
                  className="glass-card p-4 hover:border-primary/50 cursor-pointer transition-all hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-text-muted uppercase tracking-wider flex items-center gap-1.5">
                      <TrendingUp size={13} className="text-secondary" /> Spend Forecast
                    </span>
                    <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-surface border border-border-card text-text-muted">
                      {forecast.confidence} Conf.
                    </span>
                  </div>
                  <p className="font-mono text-lg font-bold text-text-primary">
                    {sym}{forecast.scenarios[1].projectedTotal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                  </p>
                  <p className="text-[11px] text-text-muted mt-1">
                    {forecast.scenarios[1].exceedsBudget ? (
                      <span className="text-danger font-medium">Projected to exceed budget</span>
                    ) : (
                      <span className="text-success font-medium">On track to finish under limit</span>
                    )}
                  </p>
                </div>

                {/* Mini Health Score Widget */}
                <div
                  onClick={() => navigate('/health')}
                  className="glass-card p-4 hover:border-primary/50 cursor-pointer transition-all hover:-translate-y-0.5"
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-text-muted uppercase tracking-wider flex items-center gap-1.5">
                      <Activity size={13} className="text-accent" /> Financial Health
                    </span>
                    <span className="text-[10px] text-primary hover:underline">View details →</span>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-2xl font-bold text-text-primary">{health.score}</span>
                    <span className="text-xs text-text-muted font-mono">/ 100</span>
                  </div>
                  <div className="w-full bg-surface h-1.5 rounded-full overflow-hidden mt-2 border border-border-card">
                    <div
                      className="h-full bg-main-gradient rounded-full"
                      style={{ width: `${health.score}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Glowing Trend Chart */}
              <div className="glass-card p-4 border border-primary/25 shadow-[0_0_25px_rgba(124,92,255,0.08)]">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-text-muted uppercase tracking-wider flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary animate-pulse" /> 7-Day Spending Trend
                  </span>
                  <span className="text-xs font-mono text-secondary font-bold">
                    {sym}{sparkData.reduce((s, d) => s + d.amount, 0).toLocaleString('en-IN')} total
                  </span>
                </div>
                <ResponsiveContainer width="100%" height={80}>
                  <AreaChart data={sparkData}>
                    <defs>
                      <linearGradient id="dashTrendGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#7C5CFF" stopOpacity={0.4} />
                        <stop offset="60%" stopColor="#22D3EE" stopOpacity={0.15} />
                        <stop offset="100%" stopColor="#22D3EE" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Tooltip
                      contentStyle={{
                        background: 'rgba(18, 24, 41, 0.95)',
                        border: '1px solid rgba(124, 92, 255, 0.35)',
                        borderRadius: 10,
                        fontSize: 11,
                        boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
                        backdropFilter: 'blur(8px)',
                      }}
                      formatter={(v: any) => [`${sym}${Number(v || 0).toLocaleString('en-IN')}`, 'Spent']}
                    />
                    <Area
                      type="monotone"
                      dataKey="amount"
                      stroke="#7C5CFF"
                      strokeWidth={2.5}
                      fill="url(#dashTrendGrad)"
                      dot={{ r: 3.5, fill: '#22D3EE', stroke: '#121829', strokeWidth: 1.5 }}
                      activeDot={{ r: 5, fill: '#FFFFFF', stroke: '#7C5CFF', strokeWidth: 2 }}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </>
          )}
        </div>
      </div>

      {/* Recent Transactions Section */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <h2 className="font-heading font-semibold text-base text-text-primary">Recent Transactions</h2>
            {filterCategory && (
              <span
                onClick={() => setFilterCategory(null)}
                className="text-xs text-primary border border-primary/30 bg-primary/10 px-2.5 py-0.5 rounded-full cursor-pointer hover:bg-primary/20 flex items-center gap-1"
              >
                Filtered: {filterCategory} ✕
              </span>
            )}
          </div>
          <button
            onClick={() => navigate('/expenses')}
            className="text-xs text-primary hover:underline flex items-center gap-1"
          >
            All expenses <ChevronRight size={14} />
          </button>
        </div>

        {displayExpenses.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-text-muted text-sm">No expenses found for this selection.</p>
          </div>
        ) : (
          <div className="divide-y divide-border-card/40">
            {displayExpenses.slice(0, 6).map(expense => (
              <div
                key={expense.id}
                onClick={() => navigate('/expenses')}
                className="py-3 px-2 flex items-center justify-between hover:bg-white/5 rounded-input transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                    style={{ background: `${CATEGORY_COLORS[expense.category]}25`, color: CATEGORY_COLORS[expense.category] }}
                  >
                    {expense.category[0]}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-text-primary">{expense.notes || expense.category}</p>
                    <p className="text-xs text-text-muted">
                      {expense.category} · {format(new Date(expense.date), 'MMM d')} · {expense.paymentMethod}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-mono font-semibold text-sm text-text-primary">
                    {sym}{expense.amount.toLocaleString('en-IN')}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
