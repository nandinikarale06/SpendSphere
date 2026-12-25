import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format, getDaysInMonth, getDate } from 'date-fns';
import {
  TrendingUp, AlertTriangle, CheckCircle, Info, ShieldAlert,
  BarChart2, Calendar, DollarSign, Layers
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, Legend, ReferenceLine
} from 'recharts';
import { useAppStore } from '@/store/useAppStore';
import { calculateForecast, formatCurrency } from '@/utils/calculations';
import { CURRENCY_SYMBOLS } from '@/constants';

export default function ForecastPage() {
  const { expenses, budgets, bills, settings } = useAppStore();
  const [showHowPanel, setShowHowPanel] = useState(true);

  const today = new Date();
  const currentMonth = format(today, 'yyyy-MM');
  const budget = budgets[currentMonth] ?? null;
  const sym = CURRENCY_SYMBOLS[settings.currency] ?? '₹';

  const forecast = useMemo(() => {
    return calculateForecast(expenses, budget, bills, today);
  }, [expenses, budget, bills]);

  const daysInMonth = getDaysInMonth(today);
  const currentDay = getDate(today);

  // Build projected day-by-day series for the chart
  const chartData = useMemo(() => {
    const days: any[] = [];
    const spentSoFar = forecast.spentSoFar;
    const daysLeft = forecast.daysLeft;
    const unpaidBills = forecast.unpaidBillsTotal;

    const consTotal = forecast.scenarios.find(s => s.label === 'Conservative')?.projectedTotal || spentSoFar;
    const expTotal = forecast.scenarios.find(s => s.label === 'Expected')?.projectedTotal || spentSoFar;
    const highTotal = forecast.scenarios.find(s => s.label === 'High')?.projectedTotal || spentSoFar;

    // Daily increments for each scenario
    const consInc = daysLeft > 0 ? (consTotal - spentSoFar) / daysLeft : 0;
    const expInc = daysLeft > 0 ? (expTotal - spentSoFar) / daysLeft : 0;
    const highInc = daysLeft > 0 ? (highTotal - spentSoFar) / daysLeft : 0;

    // Past days (actual spend approximation)
    for (let d = 1; d <= currentDay; d++) {
      const daySpendRatio = d / currentDay;
      days.push({
        day: `Day ${d}`,
        actual: Math.round(spentSoFar * daySpendRatio),
        conservative: undefined,
        expected: undefined,
        high: undefined,
      });
    }

    // Future days (projected scenarios)
    for (let d = currentDay + 1; d <= daysInMonth; d++) {
      const step = d - currentDay;
      days.push({
        day: `Day ${d}`,
        actual: undefined,
        conservative: Math.round(spentSoFar + consInc * step),
        expected: Math.round(spentSoFar + expInc * step),
        high: Math.round(spentSoFar + highInc * step),
      });
    }

    return days;
  }, [forecast, currentDay, daysInMonth]);

  const expectedScenario = forecast.scenarios.find(s => s.label === 'Expected')!;
  const conservativeScenario = forecast.scenarios.find(s => s.label === 'Conservative')!;
  const highScenario = forecast.scenarios.find(s => s.label === 'High')!;

  const confidenceBadge = {
    Low: 'bg-danger/10 text-danger border-danger/30',
    Medium: 'bg-warning/10 text-warning border-warning/30',
    High: 'bg-success/10 text-success border-success/30',
  }[forecast.confidence];

  return (
    <div className="space-y-6">
      {/* Header with Confidence Indicator */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Future Money Forecast</h1>
          <p className="text-xs text-text-muted mt-1">
            Deterministic end-of-month projections based on historical velocity and upcoming obligations.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <span className="text-xs text-text-muted font-medium">Confidence:</span>
          <span className={`text-xs font-mono font-bold px-2.5 py-1 rounded-full border ${confidenceBadge}`}>
            {forecast.confidence} ({forecast.dataPointsUsed} days data)
          </span>
        </div>
      </div>

      {/* Main Status Headline Card */}
      <div className={`glass-card p-5 border ${expectedScenario.exceedsBudget ? 'border-danger/40 bg-danger/5' : 'border-success/30 bg-success/5'}`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className={`p-2.5 rounded-full ${expectedScenario.exceedsBudget ? 'bg-danger/20 text-danger' : 'bg-success/20 text-success'}`}>
              {expectedScenario.exceedsBudget ? <AlertTriangle size={24} /> : <CheckCircle size={24} />}
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">Primary Trajectory (Estimate)</span>
              <h2 className="text-lg md:text-xl font-bold font-heading text-text-primary mt-0.5">
                {expectedScenario.exceedsBudget ? (
                  <span>
                    Projected to exceed budget on <span className="text-danger">{expectedScenario.exceedDate || 'end of month'}</span>
                  </span>
                ) : (
                  <span>
                    On track to finish with <span className="text-success">{sym}{Math.max(0, expectedScenario.projectedRemaining).toLocaleString('en-IN', { maximumFractionDigits: 0 })}</span> left (estimate)
                  </span>
                )}
              </h2>
              <p className="text-xs text-text-muted mt-1">
                Expected end-of-month spend: <strong className="text-text-primary font-mono">{sym}{expectedScenario.projectedTotal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}</strong> vs budget {sym}{forecast.budget.toLocaleString('en-IN')}
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowHowPanel(v => !v)}
            className="btn-secondary text-xs py-2 px-3 self-start md:self-auto flex items-center gap-1.5"
          >
            <Info size={14} /> {showHowPanel ? 'Hide Calculation' : 'How was this calculated?'}
          </button>
        </div>
      </div>

      {/* 3 Scenario Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Conservative Scenario */}
        <div className="glass-card p-4 border border-border-card hover:border-secondary/50 transition-colors">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-secondary uppercase tracking-wider">Conservative Scenario</span>
            <span className="text-[10px] text-text-muted">−1 Std Dev spend</span>
          </div>
          <p className="font-mono text-2xl font-bold text-text-primary">
            {sym}{conservativeScenario.projectedTotal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
          <p className="text-xs text-text-muted mt-1">
            Remaining: <span className={conservativeScenario.projectedRemaining >= 0 ? 'text-success font-semibold' : 'text-danger font-semibold'}>
              {sym}{Math.abs(conservativeScenario.projectedRemaining).toLocaleString('en-IN', { maximumFractionDigits: 0 })} {conservativeScenario.projectedRemaining < 0 ? 'deficit' : ''}
            </span>
          </p>
        </div>

        {/* Expected Scenario */}
        <div className="glass-card p-4 border border-primary/50 bg-primary/5 shadow-glow-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-primary uppercase tracking-wider">Expected Scenario (Base)</span>
            <span className="text-[10px] text-text-muted">Blended daily rate</span>
          </div>
          <p className="font-mono text-2xl font-bold text-primary">
            {sym}{expectedScenario.projectedTotal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
          <p className="text-xs text-text-muted mt-1">
            Remaining: <span className={expectedScenario.projectedRemaining >= 0 ? 'text-success font-semibold' : 'text-danger font-semibold'}>
              {sym}{Math.abs(expectedScenario.projectedRemaining).toLocaleString('en-IN', { maximumFractionDigits: 0 })} {expectedScenario.projectedRemaining < 0 ? 'deficit' : ''}
            </span>
          </p>
        </div>

        {/* High Scenario */}
        <div className="glass-card p-4 border border-border-card hover:border-danger/50 transition-colors">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-warning uppercase tracking-wider">High Spend Scenario</span>
            <span className="text-[10px] text-text-muted">+1 Std Dev spend</span>
          </div>
          <p className="font-mono text-2xl font-bold text-text-primary">
            {sym}{highScenario.projectedTotal.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
          </p>
          <p className="text-xs text-text-muted mt-1">
            Remaining: <span className={highScenario.projectedRemaining >= 0 ? 'text-success font-semibold' : 'text-danger font-semibold'}>
              {sym}{Math.abs(highScenario.projectedRemaining).toLocaleString('en-IN', { maximumFractionDigits: 0 })} {highScenario.projectedRemaining < 0 ? 'deficit' : ''}
            </span>
          </p>
        </div>
      </div>

      {/* Projection Chart */}
      <div className="glass-card p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-heading font-semibold text-sm text-text-primary">End-Of-Month Spend Projections</h2>
            <p className="text-[11px] text-text-muted">Shaded area represents probability spread between Conservative and High scenarios.</p>
          </div>
          <div className="flex items-center gap-4 text-xs font-mono">
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-0.5 bg-secondary" /> Actual</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-0.5 bg-primary" /> Expected</span>
            <span className="flex items-center gap-1.5"><span className="w-2.5 h-0.5 bg-danger" /> Budget Limit</span>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={320}>
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#263052" opacity={0.6} />
            <XAxis dataKey="day" stroke="#94A3B8" fontSize={11} tickLine={false} />
            <YAxis stroke="#94A3B8" fontSize={11} tickFormatter={(v) => `${sym}${(v / 1000).toFixed(0)}k`} />
            <Tooltip
              contentStyle={{ background: '#121829', border: '1px solid #263052', borderRadius: 8, fontSize: 12 }}
              formatter={(val: any) => [`${sym}${Number(val || 0).toLocaleString('en-IN')}`, '']}
            />
            {forecast.budget > 0 && (
              <ReferenceLine y={forecast.budget} stroke="#FB7185" strokeDasharray="4 4" label={{ value: 'Budget Limit', fill: '#FB7185', fontSize: 10 }} />
            )}
            <Area type="monotone" dataKey="high" stroke="#FBBF24" fill="#7C5CFF" fillOpacity={0.15} strokeWidth={1.5} name="High Range" />
            <Area type="monotone" dataKey="expected" stroke="#7C5CFF" fill="none" strokeWidth={2.5} name="Expected" />
            <Area type="monotone" dataKey="conservative" stroke="#22D3EE" fill="none" strokeWidth={1.5} name="Conservative" />
            <Area type="monotone" dataKey="actual" stroke="#22D3EE" fill="#22D3EE" fillOpacity={0.3} strokeWidth={2.5} name="Actual Spent" />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* "How Was This Calculated?" Explainability Panel */}
      <AnimatePresence>
        {showHowPanel && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="glass-card p-5 border border-primary/20 space-y-4"
          >
            <div className="flex items-center gap-2">
              <Layers size={16} className="text-primary" />
              <h3 className="font-heading font-semibold text-sm text-text-primary">
                Transparent Methodology & Calculation Inputs
              </h3>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="bg-surface p-3 rounded-input border border-border-card">
                <span className="text-text-muted block">Historical Daily Mean</span>
                <span className="font-mono font-bold text-text-primary">{sym}{forecast.avgDailySpend.toFixed(0)}/day</span>
              </div>
              <div className="bg-surface p-3 rounded-input border border-border-card">
                <span className="text-text-muted block">Recent (7-day) Velocity</span>
                <span className="font-mono font-bold text-secondary">{sym}{forecast.recentAvgDailySpend.toFixed(0)}/day</span>
              </div>
              <div className="bg-surface p-3 rounded-input border border-border-card">
                <span className="text-text-muted block">Standard Deviation (σ)</span>
                <span className="font-mono font-bold text-warning">±{sym}{forecast.stdDevDailySpend.toFixed(0)}</span>
              </div>
              <div className="bg-surface p-3 rounded-input border border-border-card">
                <span className="text-text-muted block">Unpaid Bills Queued</span>
                <span className="font-mono font-bold text-accent">{sym}{forecast.unpaidBillsTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>

            <div className="text-xs text-text-muted space-y-1.5 leading-relaxed bg-surface/60 p-3 rounded-input border border-border-card">
              <p>
                <strong>Formula:</strong> <code>Expected = Spent So Far + (0.6 × Recent Rate + 0.4 × Historical Rate) × Days Left + Unpaid Bills</code>
              </p>
              <p>
                <strong>Confidence Rules:</strong> Low confidence is assigned when fewer than 7 days of spending history are available. Estimates automatically recompute whenever you add expenses, update bills, or alter your budget.
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
