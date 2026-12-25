import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import {
  Target, Sparkles, Sliders, Check, RotateCcw, AlertTriangle, Layers,
  ChevronRight, Save, Info, Wallet, TrendingUp, TrendingDown,
  ArrowRight, ShieldCheck, Zap, Plus, Minus
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import {
  CATEGORIES, CATEGORY_COLORS, CATEGORY_EMOJIS,
  BUDGET_TEMPLATES, CURRENCY_SYMBOLS
} from '@/constants';
import {
  getMonthExpenses, getTotalSpent, getSpentByCategory, formatCurrency
} from '@/utils/calculations';
import { toast } from '@/components/ui/Toast';
import type { Budget, Category } from '@/types';

// Category Gradient & Luminous Aura Configurations
const CATEGORY_THEMES: Record<Category, {
  gradient: string;
  glow: string;
  halo: string;
  border: string;
  textColor: string;
  accent: string;
}> = {
  Food: {
    gradient: 'linear-gradient(90deg, #FB923C 0%, #FBBF24 100%)',
    glow: 'rgba(251, 146, 60, 0.45)',
    halo: 'rgba(251, 146, 60, 0.16)',
    border: 'rgba(251, 146, 60, 0.35)',
    textColor: 'text-amber-400',
    accent: '#FB923C',
  },
  Transport: {
    gradient: 'linear-gradient(90deg, #22D3EE 0%, #38BDF8 100%)',
    glow: 'rgba(34, 211, 238, 0.45)',
    halo: 'rgba(34, 211, 238, 0.16)',
    border: 'rgba(34, 211, 238, 0.35)',
    textColor: 'text-cyan-400',
    accent: '#22D3EE',
  },
  Shopping: {
    gradient: 'linear-gradient(90deg, #F472B6 0%, #FB7185 100%)',
    glow: 'rgba(244, 114, 182, 0.45)',
    halo: 'rgba(244, 114, 182, 0.16)',
    border: 'rgba(244, 114, 182, 0.35)',
    textColor: 'text-pink-400',
    accent: '#F472B6',
  },
  Bills: {
    gradient: 'linear-gradient(90deg, #8B5CF6 0%, #A78BFA 100%)',
    glow: 'rgba(139, 92, 246, 0.45)',
    halo: 'rgba(139, 92, 246, 0.16)',
    border: 'rgba(139, 92, 246, 0.35)',
    textColor: 'text-purple-400',
    accent: '#8B5CF6',
  },
  Entertainment: {
    gradient: 'linear-gradient(90deg, #FBBF24 0%, #FACC15 100%)',
    glow: 'rgba(251, 191, 36, 0.45)',
    halo: 'rgba(251, 191, 36, 0.16)',
    border: 'rgba(251, 191, 36, 0.35)',
    textColor: 'text-yellow-400',
    accent: '#FBBF24',
  },
  Health: {
    gradient: 'linear-gradient(90deg, #10B981 0%, #34D399 100%)',
    glow: 'rgba(52, 211, 153, 0.45)',
    halo: 'rgba(52, 211, 153, 0.16)',
    border: 'rgba(52, 211, 153, 0.35)',
    textColor: 'text-emerald-400',
    accent: '#34D399',
  },
  Education: {
    gradient: 'linear-gradient(90deg, #3B82F6 0%, #22D3EE 100%)',
    glow: 'rgba(59, 130, 246, 0.45)',
    halo: 'rgba(59, 130, 246, 0.16)',
    border: 'rgba(59, 130, 246, 0.35)',
    textColor: 'text-blue-400',
    accent: '#3B82F6',
  },
  Travel: {
    gradient: 'linear-gradient(90deg, #2DD4BF 0%, #14B8A6 100%)',
    glow: 'rgba(45, 212, 191, 0.45)',
    halo: 'rgba(45, 212, 191, 0.16)',
    border: 'rgba(45, 212, 191, 0.35)',
    textColor: 'text-teal-400',
    accent: '#2DD4BF',
  },
  Other: {
    gradient: 'linear-gradient(90deg, #94A3B8 0%, #CBD5E1 100%)',
    glow: 'rgba(148, 163, 184, 0.45)',
    halo: 'rgba(148, 163, 184, 0.16)',
    border: 'rgba(148, 163, 184, 0.35)',
    textColor: 'text-slate-400',
    accent: '#94A3B8',
  },
};

export default function BudgetPage() {
  const { budgets, expenses, settings, user, saveBudget } = useAppStore();
  const today = new Date();
  const currentMonth = format(today, 'yyyy-MM');
  const existingBudget = budgets[currentMonth] ?? null;
  const sym = CURRENCY_SYMBOLS[settings.currency] ?? '₹';

  // Budget form state
  const [totalLimit, setTotalLimit] = useState(existingBudget?.totalLimit || 25000);
  const [categoryLimits, setCategoryLimits] = useState<Partial<Record<Category, number>>>(
    existingBudget?.categoryLimits || {
      Food: 5000, Transport: 2500, Shopping: 4000, Bills: 2000,
      Entertainment: 1500, Health: 2000, Education: 4000, Travel: 2000, Other: 1500,
    }
  );
  const [rollover, setRollover] = useState(existingBudget?.rolloverUnused ?? false);

  // Sync if store changes
  useEffect(() => {
    if (existingBudget) {
      setTotalLimit(existingBudget.totalLimit);
      setCategoryLimits(existingBudget.categoryLimits);
      setRollover(existingBudget.rolloverUnused);
    }
  }, [existingBudget]);

  const monthExpenses = getMonthExpenses(expenses, currentMonth);
  const totalSpent = getTotalSpent(monthExpenses);
  const spentByCategory = getSpentByCategory(monthExpenses);

  const sumCategoryLimits = Object.values(categoryLimits).reduce((s, v) => s + (v || 0), 0);
  const overallPct = totalLimit > 0 ? (totalSpent / totalLimit) * 100 : 0;
  const remainingBudget = totalLimit - totalSpent;

  // Apply Template
  const applyTemplate = (name: keyof typeof BUDGET_TEMPLATES) => {
    const tmpl = BUDGET_TEMPLATES[name];
    setTotalLimit(tmpl.totalLimit);
    setCategoryLimits(tmpl.categoryLimits);
    toast(`Applied "${name}" budget template`, 'success');
  };

  // 50/30/20 AI Recommendation Rule
  const apply503020Rule = () => {
    const income = settings.monthlyIncome || totalLimit;
    const needs = income * 0.5;   // Food, Bills, Transport, Health
    const wants = income * 0.3;   // Shopping, Entertainment, Travel
    const savings = income * 0.2; // Reserve

    setTotalLimit(income - savings);
    setCategoryLimits({
      Food: Math.round(needs * 0.4),
      Bills: Math.round(needs * 0.3),
      Transport: Math.round(needs * 0.2),
      Health: Math.round(needs * 0.1),
      Shopping: Math.round(wants * 0.5),
      Entertainment: Math.round(wants * 0.3),
      Travel: Math.round(wants * 0.2),
      Education: Math.round(income * 0.05),
      Other: Math.round(income * 0.05),
    });
    toast('Calculated 50/30/20 budget recommendation!', 'info');
  };

  const handleSave = () => {
    if (!user) return;
    const b: Budget = {
      userId: user.id,
      month: currentMonth,
      totalLimit,
      categoryLimits,
      rolloverUnused: rollover,
      updatedAt: new Date().toISOString(),
    };
    saveBudget(b);
    toast('Budget limits saved successfully ✓', 'success');
  };

  const adjustCategoryLimit = (cat: Category, delta: number) => {
    setCategoryLimits(prev => {
      const current = prev[cat] || 0;
      const next = Math.max(0, current + delta);
      return { ...prev, [cat]: next };
    });
  };

  return (
    <div className="space-y-6 pb-8">
      {/* 1. Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-mono text-secondary bg-secondary/10 border border-secondary/25 px-3 py-1 rounded-full mb-2">
            <Target size={13} /> SpendSphere Smart Allocation Engine
          </div>
          <h1 className="page-title flex items-center gap-2.5">
            Budget Management
          </h1>
          <p className="text-xs text-text-muted mt-1">
            Configure monthly ceiling limits and category targets for {format(today, 'MMMM yyyy')}.
          </p>
        </div>
        <button
          onClick={handleSave}
          className="btn-primary text-xs py-2.5 px-6 flex items-center gap-2 shadow-[0_0_25px_rgba(124,92,255,0.45)] hover:scale-105 transition-all self-start sm:self-auto"
        >
          <Save size={16} /> Save Budget Limits
        </button>
      </div>

      {/* 2. Interactive Templates & Smart Recommender Bar */}
      <div className="glass-card p-4 md:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 border border-primary/25 shadow-[0_4px_24px_rgba(7,11,24,0.5)]">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-xs font-semibold text-text-muted uppercase tracking-wider flex items-center gap-1.5">
            <Layers size={14} className="text-secondary" /> Presets:
          </span>
          {(['Student', 'Family', 'Minimal'] as const).map(tmpl => (
            <button
              key={tmpl}
              onClick={() => applyTemplate(tmpl)}
              className="text-xs px-3.5 py-1.5 rounded-full border border-border-card bg-[#0B1024]/80 hover:border-secondary hover:bg-secondary/10 transition-all text-text-primary font-medium shadow-[0_0_10px_rgba(0,0,0,0.3)] hover:scale-105"
            >
              {tmpl}
            </button>
          ))}
        </div>

        <button
          onClick={apply503020Rule}
          className="btn-secondary text-xs py-2 px-4 flex items-center gap-2 text-secondary border-secondary/40 hover:bg-secondary/20 hover:border-secondary shadow-[0_0_15px_rgba(34,211,238,0.15)] self-start md:self-auto"
        >
          <Sparkles size={15} className="text-secondary animate-pulse" />
          <span>AI 50/30/20 Rule Recommender</span>
        </button>
      </div>

      {/* 3. Upgraded Overall Monthly Budget Section */}
      <div className="glass-card p-6 md:p-7 space-y-6 relative overflow-hidden border border-primary/30 shadow-[0_8px_36px_rgba(0,0,0,0.55)]">
        {/* Subtle Ambient Cosmic Corner Glare */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-radial-violet rounded-full filter blur-[80px] pointer-events-none opacity-40 -mr-20 -mt-20" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-radial-cyan rounded-full filter blur-[90px] pointer-events-none opacity-30 -ml-20 -mb-20" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-4 border-b border-[rgba(56,189,248,0.15)]">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-text-muted flex items-center gap-2">
              <Wallet size={14} className="text-primary" /> Overall Monthly Spend Ceiling
            </span>
            <div className="flex items-baseline gap-3 mt-2">
              <span className="font-heading font-bold text-3xl md:text-4xl text-text-primary tracking-tight">
                {sym}{totalLimit.toLocaleString('en-IN')}
              </span>
              <span className="text-xs font-mono font-medium px-2.5 py-1 rounded-full bg-surface border border-border-card text-text-muted">
                {format(today, 'MMMM yyyy')}
              </span>
            </div>
          </div>

          {/* 3 Metric Pills */}
          <div className="grid grid-cols-3 gap-3 shrink-0">
            <div className="p-3 rounded-xl bg-[#0B1024]/90 border border-border-card text-center min-w-[90px]">
              <span className="text-[10px] text-text-muted uppercase font-mono block">Spent</span>
              <span className="text-sm font-mono font-bold text-text-primary mt-0.5 block">
                {sym}{totalSpent.toLocaleString('en-IN')}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[#0B1024]/90 border border-border-card text-center min-w-[90px]">
              <span className="text-[10px] text-text-muted uppercase font-mono block">Remaining</span>
              <span className={`text-sm font-mono font-bold mt-0.5 block ${remainingBudget < 0 ? 'text-danger' : 'text-success'}`}>
                {sym}{Math.abs(remainingBudget).toLocaleString('en-IN')}
              </span>
            </div>
            <div className="p-3 rounded-xl bg-[#0B1024]/90 border border-border-card text-center min-w-[90px]">
              <span className="text-[10px] text-text-muted uppercase font-mono block">Pace</span>
              <span className={`text-sm font-mono font-bold mt-0.5 block ${overallPct > 100 ? 'text-danger' : overallPct > 85 ? 'text-warning' : 'text-secondary'}`}>
                {Math.round(overallPct)}%
              </span>
            </div>
          </div>
        </div>

        {/* Glowing Luminous Progress Bar */}
        <div className="space-y-2 relative z-10">
          <div className="flex items-center justify-between text-xs text-text-muted">
            <span className="font-medium">Monthly Budget Consumption</span>
            <span className="font-mono font-semibold text-text-primary">
              {sym}{totalSpent.toLocaleString('en-IN')} / {sym}{totalLimit.toLocaleString('en-IN')}
            </span>
          </div>
          <div className="w-full bg-[#070B18] h-3.5 rounded-full overflow-hidden p-0.5 border border-[rgba(56,189,248,0.22)] shadow-[inset_0_2px_4px_rgba(0,0,0,0.6)]">
            <div
              className={`h-full rounded-full transition-all duration-700 ease-out ${
                overallPct > 100
                  ? 'bg-gradient-to-r from-danger to-red-500 shadow-[0_0_15px_rgba(251,113,133,0.6)]'
                  : overallPct > 85
                  ? 'bg-gradient-to-r from-warning to-amber-500 shadow-[0_0_15px_rgba(251,191,36,0.6)]'
                  : 'bg-main-gradient shadow-[0_0_18px_rgba(34,211,238,0.6)]'
              }`}
              style={{ width: `${Math.min(100, Math.max(0, overallPct))}%` }}
            />
          </div>
        </div>

        {/* Global Monthly Slider Control */}
        <div className="space-y-3 relative z-10 pt-1">
          <div className="flex items-center justify-between text-xs text-text-muted">
            <span className="flex items-center gap-1.5 font-medium">
              <Sliders size={13} className="text-secondary" /> Drag to adjust total ceiling:
            </span>
            <span className="font-mono text-primary font-bold">{sym}{totalLimit.toLocaleString('en-IN')}</span>
          </div>
          <input
            type="range"
            min={5000}
            max={150000}
            step={1000}
            value={totalLimit}
            onChange={e => setTotalLimit(parseInt(e.target.value, 10))}
            className="w-full accent-primary cursor-pointer h-2 bg-[#0B1024] rounded-lg border border-border-card"
          />
          <div className="flex justify-between text-[10px] text-text-muted font-mono">
            <span>{sym}5,000</span>
            <span>{sym}75,000</span>
            <span>{sym}1,50,000</span>
          </div>
        </div>

        {/* Rollover Toggle Pill */}
        <div className="relative z-10 pt-3 border-t border-[rgba(56,189,248,0.15)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-secondary/10 border border-secondary/25 flex items-center justify-center text-secondary">
              <RotateCcw size={15} />
            </div>
            <div>
              <span className="text-xs font-semibold text-text-primary block">
                Rollover Unspent Budget to Next Month
              </span>
              <span className="text-[11px] text-text-muted">
                Surplus remaining at month-end automatically credits to next month's total limit.
              </span>
            </div>
          </div>

          <label className="relative inline-flex items-center cursor-pointer self-start sm:self-auto shrink-0">
            <input
              type="checkbox"
              checked={rollover}
              onChange={e => setRollover(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-[#0B1024] border border-border-card peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-main-gradient peer-checked:border-primary shadow-[0_0_12px_rgba(0,0,0,0.5)]"></div>
          </label>
        </div>

        {/* Warning if category sum exceeds monthly limit */}
        {sumCategoryLimits > totalLimit && (
          <div className="relative z-10 p-3 rounded-xl bg-warning/15 border border-warning/40 text-xs text-warning flex items-center gap-2.5 shadow-[0_0_18px_rgba(251,191,36,0.2)]">
            <AlertTriangle size={16} className="shrink-0" />
            <span>
              Category allocations sum to <strong>{sym}{sumCategoryLimits.toLocaleString('en-IN')}</strong>, exceeding your total ceiling by <strong>{sym}{(sumCategoryLimits - totalLimit).toLocaleString('en-IN')}</strong>. Adjust sliders below or increase the ceiling.
            </span>
          </div>
        )}
      </div>

      {/* 4. Redesigned Category Budgets — Premium Interactive Grid of Glass Cards */}
      <div className="space-y-4">
        <div className="flex items-center justify-between px-1">
          <div>
            <h2 className="font-heading font-bold text-lg text-text-primary flex items-center gap-2">
              <Layers size={18} className="text-secondary" /> Category Budgets Breakdown
            </h2>
            <p className="text-xs text-text-muted mt-0.5">
              Interactive individual category targets with live spending halos and fluid progress bars.
            </p>
          </div>
          <span className="text-xs font-mono text-text-muted bg-[#0B1024] px-3 py-1 rounded-full border border-border-card">
            {CATEGORIES.length} Categories Tracked
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {CATEGORIES.map(cat => {
            const limit = categoryLimits[cat] || 0;
            const spent = spentByCategory[cat] || 0;
            const pct = limit > 0 ? (spent / limit) * 100 : 0;
            const isExceeded = spent > limit && limit > 0;
            const theme = CATEGORY_THEMES[cat];
            const remainingCat = Math.max(0, limit - spent);

            return (
              <motion.div
                key={cat}
                whileHover={{ y: -2 }}
                transition={{ duration: 0.2 }}
                className={`glass-card p-5 space-y-4 border transition-all duration-300 relative overflow-hidden group ${
                  isExceeded
                    ? 'border-danger/50 shadow-[0_0_25px_rgba(251,113,133,0.22)] bg-[#141226]/85'
                    : 'border-[rgba(56,189,248,0.18)] hover:border-secondary/40 shadow-[0_6px_24px_rgba(7,11,24,0.5)]'
                }`}
              >
                {/* Subtle Ambient Icon Glare on Card Corner */}
                <div
                  className="absolute -top-12 -right-12 w-32 h-32 rounded-full pointer-events-none filter blur-[40px] opacity-20 transition-opacity duration-300 group-hover:opacity-40"
                  style={{ background: isExceeded ? '#FB7185' : theme.accent }}
                />

                {/* Card Header: Large Circular Icon with Halo + Name + Status Badges */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3.5">
                    {/* Large circular category icon with luminous colored halo */}
                    <div
                      className="w-12 h-12 rounded-2xl flex items-center justify-center text-xl shrink-0 transition-transform duration-300 group-hover:scale-105"
                      style={{
                        background: theme.halo,
                        border: `1.5px solid ${theme.border}`,
                        boxShadow: `0 0 20px ${theme.glow}`,
                      }}
                    >
                      <span>{CATEGORY_EMOJIS[cat]}</span>
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-heading font-bold text-base text-text-primary tracking-tight">
                          {cat}
                        </span>
                        {isExceeded && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-danger/20 text-danger border border-danger/40 animate-pulse">
                            Limit Exceeded
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-text-muted mt-0.5">
                        {isExceeded
                          ? `Exceeded by ${sym}${(spent - limit).toLocaleString('en-IN')}`
                          : `${sym}${remainingCat.toLocaleString('en-IN')} remaining`}
                      </p>
                    </div>
                  </div>

                  {/* Percentage Indicator Badge */}
                  <div className="text-right">
                    <span
                      className={`text-xs font-mono font-bold px-2.5 py-1 rounded-full border ${
                        isExceeded
                          ? 'bg-danger/15 text-danger border-danger/30'
                          : pct > 80
                          ? 'bg-warning/15 text-warning border-warning/30'
                          : 'bg-surface text-secondary border-secondary/30'
                      }`}
                    >
                      {Math.round(pct)}%
                    </span>
                  </div>
                </div>

                {/* Spend Figures Breakdown */}
                <div className="flex items-baseline justify-between text-xs pt-1">
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-text-muted">Spent:</span>
                    <span className="font-mono font-bold text-text-primary">
                      {sym}{spent.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-text-muted">Target Limit:</span>
                    <span className="font-mono font-bold text-text-primary">
                      {sym}{limit.toLocaleString('en-IN')}
                    </span>
                  </div>
                </div>

                {/* Animated Gradient Progress Bar */}
                <div className="space-y-1.5">
                  <div className="w-full bg-[#070B18] h-2.5 rounded-full overflow-hidden p-0.5 border border-white/5 shadow-[inset_0_1px_3px_rgba(0,0,0,0.5)]">
                    <div
                      className="h-full rounded-full transition-all duration-500 ease-out"
                      style={{
                        width: `${Math.min(100, pct)}%`,
                        background: isExceeded
                          ? 'linear-gradient(90deg, #FB7185 0%, #FF0040 100%)'
                          : theme.gradient,
                        boxShadow: isExceeded
                          ? '0 0 12px rgba(255,0,64,0.6)'
                          : `0 0 12px ${theme.glow}`,
                      }}
                    />
                  </div>
                </div>

                {/* Interactive Slider & Quick Increment Buttons */}
                <div className="pt-2 border-t border-[rgba(56,189,248,0.1)] flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => adjustCategoryLimit(cat, -500)}
                    className="w-7 h-7 rounded-lg bg-[#0B1024] hover:bg-white/10 border border-border-card flex items-center justify-center text-text-muted hover:text-text-primary text-xs shrink-0 transition-colors"
                    title="Decrease by ₹500"
                  >
                    <Minus size={12} />
                  </button>

                  <input
                    type="range"
                    min={0}
                    max={Math.max(25000, totalLimit * 0.5)}
                    step={500}
                    value={limit}
                    onChange={e => {
                      const val = parseInt(e.target.value, 10);
                      setCategoryLimits(prev => ({ ...prev, [cat]: val }));
                    }}
                    className="w-full cursor-pointer accent-primary h-1.5 bg-[#070B18] rounded-lg"
                  />

                  <button
                    type="button"
                    onClick={() => adjustCategoryLimit(cat, 500)}
                    className="w-7 h-7 rounded-lg bg-[#0B1024] hover:bg-white/10 border border-border-card flex items-center justify-center text-text-muted hover:text-text-primary text-xs shrink-0 transition-colors"
                    title="Increase by ₹500"
                  >
                    <Plus size={12} />
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
