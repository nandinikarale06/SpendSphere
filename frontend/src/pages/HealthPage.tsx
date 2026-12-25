import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { format } from 'date-fns';
import {
  Heart, Shield, TrendingUp, Sparkles, AlertCircle, ArrowUpRight,
  Info, CheckCircle2, ChevronRight
} from 'lucide-react';
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from 'recharts';
import { useAppStore } from '@/store/useAppStore';
import { calculateHealthScore, formatCurrency } from '@/utils/calculations';
import { CURRENCY_SYMBOLS } from '@/constants';
import type { HealthScoreFactors } from '@/types';

export default function HealthPage() {
  const { expenses, budgets, goals, settings, healthScores } = useAppStore();
  const today = new Date();
  const currentMonth = format(today, 'yyyy-MM');
  const budget = budgets[currentMonth] ?? null;
  const sym = CURRENCY_SYMBOLS[settings.currency] ?? '₹';

  const { score, factors } = useMemo(() => {
    return calculateHealthScore(expenses, budget, goals, settings, today);
  }, [expenses, budget, goals, settings]);

  // Combined score history (saved snapshots + current computed month)
  const scoreHistoryData = useMemo(() => {
    const history = [...healthScores]
      .sort((a, b) => a.month.localeCompare(b.month))
      .map(s => ({
        month: s.month,
        score: s.score,
      }));

    if (!history.find(h => h.month === currentMonth)) {
      history.push({
        month: `${currentMonth} (Now)`,
        score,
      });
    }
    return history;
  }, [healthScores, currentMonth, score]);

  // 3-5 Rule-Based Suggestions with deterministic projected point gains
  const suggestions = useMemo(() => {
    const list: { text: string; action: string; pointGain: number; category: string }[] = [];

    // 1. Budget Adherence factor
    if (factors.budgetAdherence.score < factors.budgetAdherence.max) {
      const neededCut = Math.max(0, factors.budgetAdherence.spent - factors.budgetAdherence.limit * 0.7);
      list.push({
        text: `Slow down discretionary spending by ${sym}${Math.round(neededCut).toLocaleString('en-IN')} this month to stay under 70% budget utilization.`,
        action: 'Budget Adherence',
        pointGain: factors.budgetAdherence.max - factors.budgetAdherence.score,
        category: 'budget',
      });
    }

    // 2. Savings Progress factor
    if (factors.savingsProgress.score < factors.savingsProgress.max) {
      list.push({
        text: `Allocate funds towards your active savings goals to increase your savings completion ratio.`,
        action: 'Savings Progress',
        pointGain: factors.savingsProgress.max - factors.savingsProgress.score,
        category: 'savings',
      });
    }

    // 3. Emergency Reserve factor
    if (factors.emergencyReserve.score < factors.emergencyReserve.max) {
      list.push({
        text: `Increase your monthly savings reserve setting (currently ${sym}${settings.savingsReserve.toLocaleString('en-IN')}) towards the recommended 3 months of income.`,
        action: 'Emergency Fund',
        pointGain: Math.min(10, factors.emergencyReserve.max - factors.emergencyReserve.score),
        category: 'reserve',
      });
    }

    // 4. Consistency factor
    if (factors.spendingConsistency.score < factors.spendingConsistency.max) {
      list.push({
        text: `Distribute your purchases evenly throughout the month to reduce standard deviation spikes.`,
        action: 'Spending Velocity',
        pointGain: factors.spendingConsistency.max - factors.spendingConsistency.score,
        category: 'consistency',
      });
    }

    if (list.length === 0) {
      list.push({
        text: `Outstanding financial discipline! Maintain your current savings and budget limits to keep a 100/100 score.`,
        action: 'Maintain Habits',
        pointGain: 0,
        category: 'general',
      });
    }

    return list.slice(0, 4);
  }, [factors, settings, sym]);

  // Gauge colors
  const scoreColor = score >= 80 ? '#34D399' : score >= 60 ? '#FBBF24' : '#FB7185';
  const circumference = 2 * Math.PI * 70;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="page-title">Financial Health Score</h1>
        <p className="text-xs text-text-muted mt-1">
          A holistic, explainable 0–100 indicator computed from four core pillars of personal finance.
        </p>
      </div>

      {/* Prominent Educational Disclaimer */}
      <div className="p-3.5 rounded-card bg-surface/60 border border-border-card text-xs text-text-muted flex items-start gap-2.5">
        <Info size={16} className="text-secondary shrink-0 mt-0.5" />
        <p>
          <strong>Educational indicator:</strong> This score is mathematically derived from your tracked income, spending volatility, and savings habits inside SpendSphere. It is not a credit score (like CIBIL/FICO) or professional financial advisory.
        </p>
      </div>

      {/* Main Score & Factor Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Animated Circular Gauge */}
        <div className="lg:col-span-5 glass-card p-6 flex flex-col items-center justify-center">
          <span className="text-xs font-semibold uppercase tracking-wider text-text-muted mb-4">Overall Score</span>
          <div className="relative w-48 h-48 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90" viewBox="0 0 160 160">
              <circle
                cx="80"
                cy="80"
                r="70"
                fill="none"
                stroke="#1A2138"
                strokeWidth="12"
              />
              <circle
                cx="80"
                cy="80"
                r="70"
                fill="none"
                stroke={scoreColor}
                strokeWidth="12"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                style={{ transition: 'stroke-dashoffset 1.2s ease, stroke 0.5s ease' }}
              />
            </svg>
            <div className="absolute flex flex-col items-center">
              <span className="font-mono text-5xl font-bold text-text-primary">{score}</span>
              <span className="text-xs text-text-muted font-mono mt-0.5">out of 100</span>
              <span
                className="text-[11px] font-semibold px-2 py-0.5 rounded-full mt-2"
                style={{ color: scoreColor, backgroundColor: `${scoreColor}20` }}
              >
                {score >= 80 ? 'Excellent' : score >= 60 ? 'Moderate' : 'Needs Work'}
              </span>
            </div>
          </div>
        </div>

        {/* 4 Factor Cards with Formulas and Real Numbers */}
        <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
          {/* Factor 1: Budget Adherence (30 pts) */}
          <div className="glass-card p-4 border border-border-card space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-text-primary">1. Budget Adherence</span>
              <span className="font-mono text-xs font-bold text-primary">
                {factors.budgetAdherence.score}/{factors.budgetAdherence.max} pts
              </span>
            </div>
            <div className="w-full bg-surface h-1.5 rounded-full overflow-hidden">
              <div className="bg-primary h-full" style={{ width: `${(factors.budgetAdherence.score / factors.budgetAdherence.max) * 100}%` }} />
            </div>
            <p className="text-[11px] text-text-muted">
              Spent {sym}{factors.budgetAdherence.spent.toLocaleString('en-IN')} of {sym}{factors.budgetAdherence.limit.toLocaleString('en-IN')} limit ({Math.round(factors.budgetAdherence.limit > 0 ? (factors.budgetAdherence.spent / factors.budgetAdherence.limit) * 100 : 0)}%).
            </p>
          </div>

          {/* Factor 2: Savings Progress (25 pts) */}
          <div className="glass-card p-4 border border-border-card space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-text-primary">2. Savings Progress</span>
              <span className="font-mono text-xs font-bold text-secondary">
                {factors.savingsProgress.score}/{factors.savingsProgress.max} pts
              </span>
            </div>
            <div className="w-full bg-surface h-1.5 rounded-full overflow-hidden">
              <div className="bg-secondary h-full" style={{ width: `${(factors.savingsProgress.score / factors.savingsProgress.max) * 100}%` }} />
            </div>
            <p className="text-[11px] text-text-muted">
              Saved {sym}{factors.savingsProgress.saved.toLocaleString('en-IN')} toward goals of {sym}{factors.savingsProgress.target.toLocaleString('en-IN')}.
            </p>
          </div>

          {/* Factor 3: Spending Consistency (20 pts) */}
          <div className="glass-card p-4 border border-border-card space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-text-primary">3. Spending Consistency</span>
              <span className="font-mono text-xs font-bold text-accent">
                {factors.spendingConsistency.score}/{factors.spendingConsistency.max} pts
              </span>
            </div>
            <div className="w-full bg-surface h-1.5 rounded-full overflow-hidden">
              <div className="bg-accent h-full" style={{ width: `${(factors.spendingConsistency.score / factors.spendingConsistency.max) * 100}%` }} />
            </div>
            <p className="text-[11px] text-text-muted">
              Average {sym}{Math.round(factors.spendingConsistency.avg)}/day with standard deviation ±{sym}{Math.round(factors.spendingConsistency.stdDev)}.
            </p>
          </div>

          {/* Factor 4: Emergency Reserve (25 pts) */}
          <div className="glass-card p-4 border border-border-card space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-text-primary">4. Emergency Reserve</span>
              <span className="font-mono text-xs font-bold text-success">
                {factors.emergencyReserve.score}/{factors.emergencyReserve.max} pts
              </span>
            </div>
            <div className="w-full bg-surface h-1.5 rounded-full overflow-hidden">
              <div className="bg-success h-full" style={{ width: `${(factors.emergencyReserve.score / factors.emergencyReserve.max) * 100}%` }} />
            </div>
            <p className="text-[11px] text-text-muted">
              Current reserve {sym}{factors.emergencyReserve.reserve.toLocaleString('en-IN')} toward 3-month target of {sym}{factors.emergencyReserve.target.toLocaleString('en-IN')}.
            </p>
          </div>
        </div>
      </div>

      {/* Rule-Based Suggestions with Estimated Point Gain */}
      <div className="glass-card p-5 space-y-4">
        <h2 className="font-heading font-semibold text-sm text-text-primary flex items-center gap-2">
          <Sparkles size={16} className="text-primary" /> Personalized Optimization Suggestions
        </h2>

        <div className="space-y-3">
          {suggestions.map((sug, i) => (
            <div
              key={i}
              className="p-3.5 rounded-input bg-surface border border-border-card flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <CheckCircle2 size={16} className="text-secondary shrink-0 mt-0.5" />
                <div>
                  <span className="text-xs font-semibold text-text-primary block">{sug.action}</span>
                  <p className="text-xs text-text-muted mt-0.5">{sug.text}</p>
                </div>
              </div>
              {sug.pointGain > 0 && (
                <div className="self-end sm:self-auto flex items-center gap-1 font-mono text-xs font-bold text-success bg-success/10 border border-success/30 px-2.5 py-1 rounded-full shrink-0">
                  <span>+{sug.pointGain} pts</span>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Monthly Score History Trend */}
      <div className="glass-card p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-heading font-semibold text-sm text-text-primary">Monthly Score Trend</h2>
            <p className="text-[11px] text-text-muted">Historical score trajectory over time.</p>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={scoreHistoryData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#263052" opacity={0.6} />
            <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} tickLine={false} />
            <YAxis stroke="#94A3B8" fontSize={11} domain={[0, 100]} />
            <Tooltip
              contentStyle={{ background: '#121829', border: '1px solid #263052', borderRadius: 8, fontSize: 12 }}
              formatter={(val: any) => [`${val} / 100`, 'Health Score']}
            />
            <Line type="monotone" dataKey="score" stroke="#7C5CFF" strokeWidth={3} dot={{ r: 4, fill: '#22D3EE' }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
