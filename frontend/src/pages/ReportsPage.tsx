import { useState, useMemo, useRef } from 'react';
import { motion } from 'framer-motion';
import { format, subMonths, parseISO, startOfMonth, endOfMonth, eachDayOfInterval, getDay } from 'date-fns';
import {
  BarChart3, PieChart as PieIcon, TrendingUp, Calendar, Download,
  ArrowUpRight, ArrowDownRight, Sparkles, FileText, Share2
} from 'lucide-react';
import {
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { jsPDF } from 'jspdf';
import { useAppStore } from '@/store/useAppStore';
import { CATEGORIES, CATEGORY_COLORS, CATEGORY_EMOJIS, CURRENCY_SYMBOLS } from '@/constants';
import { getMonthExpenses, getTotalSpent, getSpentByCategory } from '@/utils/calculations';
import { toast } from '@/components/ui/Toast';
import type { Category } from '@/types';

export default function ReportsPage() {
  const { expenses, budgets, settings } = useAppStore();
  const [dateRange, setDateRange] = useState<'month' | '3months'>('month');
  const printRef = useRef<HTMLDivElement>(null);

  const today = new Date();
  const currentMonthStr = format(today, 'yyyy-MM');
  const prevMonthStr = format(subMonths(today, 1), 'yyyy-MM');
  const sym = CURRENCY_SYMBOLS[settings.currency] ?? '₹';

  const currentBudget = budgets[currentMonthStr] ?? null;

  // Filtered Expenses
  const reportExpenses = useMemo(() => {
    if (dateRange === 'month') {
      return getMonthExpenses(expenses, currentMonthStr);
    }
    const m1 = currentMonthStr;
    const m2 = prevMonthStr;
    const m3 = format(subMonths(today, 2), 'yyyy-MM');
    return expenses.filter(e => e.date.startsWith(m1) || e.date.startsWith(m2) || e.date.startsWith(m3));
  }, [expenses, dateRange, currentMonthStr, prevMonthStr]);

  const prevMonthExpenses = getMonthExpenses(expenses, prevMonthStr);
  const currentTotal = getTotalSpent(reportExpenses);
  const prevTotal = getTotalSpent(prevMonthExpenses);
  const momPctChange = prevTotal > 0 ? ((currentTotal - prevTotal) / prevTotal) * 100 : 0;

  // Donut chart category share data
  const donutData = useMemo(() => {
    const catMap = getSpentByCategory(reportExpenses);
    return Object.entries(catMap)
      .map(([cat, amount]) => ({
        name: cat,
        value: amount as number,
        color: CATEGORY_COLORS[cat as Category] || '#94A3B8',
      }))
      .filter(item => item.value > 0)
      .sort((a, b) => b.value - a.value);
  }, [reportExpenses]);

  // Bar chart: Category vs Budget
  const barData = useMemo(() => {
    const catMap = getSpentByCategory(reportExpenses);
    return CATEGORIES.map(cat => ({
      category: cat,
      spent: catMap[cat] || 0,
      limit: currentBudget?.categoryLimits?.[cat] || 0,
    })).filter(item => item.spent > 0 || item.limit > 0);
  }, [reportExpenses, currentBudget]);

  // Weekday vs Weekend Comparison
  const weekdayWeekendData = useMemo(() => {
    let weekdaySum = 0;
    let weekendSum = 0;
    let weekdayDays = 0;
    let weekendDays = 0;

    for (const e of reportExpenses) {
      const day = getDay(parseISO(e.date));
      if (day === 0 || day === 6) {
        weekendSum += e.amount;
      } else {
        weekdaySum += e.amount;
      }
    }

    return [
      { name: 'Weekdays (Mon-Fri)', total: weekdaySum, fill: '#7C5CFF' },
      { name: 'Weekends (Sat-Sun)', total: weekendSum, fill: '#22D3EE' },
    ];
  }, [reportExpenses]);

  // GitHub-style Daily Spend Heatmap (Past 30 days)
  const heatmapDays = useMemo(() => {
    const start = startOfMonth(today);
    const end = endOfMonth(today);
    const allDays = eachDayOfInterval({ start, end });

    return allDays.map(d => {
      const dateStr = format(d, 'yyyy-MM-dd');
      const spend = expenses
        .filter(e => e.date.startsWith(dateStr))
        .reduce((sum, e) => sum + e.amount, 0);
      return { date: dateStr, day: format(d, 'd'), spend };
    });
  }, [expenses, today]);

  // Insights computation
  const insights = useMemo(() => {
    const list: string[] = [];
    const catCurrent = getSpentByCategory(getMonthExpenses(expenses, currentMonthStr));
    const catPrev = getSpentByCategory(prevMonthExpenses);

    // Food change
    const foodCurr = catCurrent['Food'] || 0;
    const foodPrev = catPrev['Food'] || 0;
    if (foodPrev > 0) {
      const foodDiff = Math.round(((foodCurr - foodPrev) / foodPrev) * 100);
      list.push(`Food spending is ${foodDiff >= 0 ? 'up' : 'down'} ${Math.abs(foodDiff)}% compared to last month.`);
    }

    // Weekend ratio
    const wkEndTotal = weekdayWeekendData[1].total;
    const wkDayTotal = weekdayWeekendData[0].total;
    if (wkDayTotal > 0 && wkEndTotal > 0) {
      const ratio = Math.round((wkEndTotal / (wkDayTotal + wkEndTotal)) * 100);
      list.push(`Weekends account for ${ratio}% of your total expenditure.`);
    }

    // Top Category
    if (donutData.length > 0) {
      const topCat = donutData[0];
      const pct = Math.round((topCat.value / currentTotal) * 100);
      list.push(`${topCat.name} is your largest expense bucket, consuming ${pct}% of your budget.`);
    }

    return list;
  }, [expenses, currentMonthStr, prevMonthExpenses, weekdayWeekendData, donutData, currentTotal]);

  // Export PDF with jsPDF
  const exportPDF = () => {
    const doc = new jsPDF();
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(20);
    doc.text('SpendSphere Financial Report', 14, 20);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    doc.text(`Generated on: ${format(new Date(), 'PPpp')}`, 14, 28);
    doc.text(`Reporting Period: ${dateRange === 'month' ? format(today, 'MMMM yyyy') : 'Past 3 Months'}`, 14, 34);
    doc.text(`Total Spent: ${sym}${currentTotal.toLocaleString('en-IN')}`, 14, 40);

    doc.setFont('helvetica', 'bold');
    doc.text('Category Breakdown:', 14, 52);

    let y = 60;
    donutData.forEach(item => {
      doc.setFont('helvetica', 'normal');
      doc.text(`${item.name}: ${sym}${item.value.toLocaleString('en-IN')} (${((item.value / currentTotal) * 100).toFixed(1)}%)`, 20, y);
      y += 8;
    });

    y += 10;
    doc.setFont('helvetica', 'bold');
    doc.text('Key Insights:', 14, y);
    y += 8;
    insights.forEach(ins => {
      doc.setFont('helvetica', 'normal');
      doc.text(`• ${ins}`, 20, y);
      y += 8;
    });

    doc.save(`SpendSphere_Report_${format(today, 'yyyy-MM')}.pdf`);
    toast('PDF report downloaded', 'success');
  };

  return (
    <div ref={printRef} className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Category-Wise Reports</h1>
          <p className="text-xs text-text-muted mt-1">
            Visual breakdown of spending patterns, trends, and automated financial insights.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-auto">
          <div className="bg-surface rounded-input p-1 border border-border-card flex gap-1 text-xs">
            <button
              onClick={() => setDateRange('month')}
              className={`px-3 py-1 rounded transition-colors ${dateRange === 'month' ? 'bg-primary text-white font-bold' : 'text-text-muted hover:text-text-primary'}`}
            >
              This Month
            </button>
            <button
              onClick={() => setDateRange('3months')}
              className={`px-3 py-1 rounded transition-colors ${dateRange === '3months' ? 'bg-primary text-white font-bold' : 'text-text-muted hover:text-text-primary'}`}
            >
              3 Months
            </button>
          </div>
          <button onClick={exportPDF} className="btn-primary text-xs py-2 px-3 flex items-center gap-1.5">
            <Download size={14} /> Export PDF
          </button>
        </div>
      </div>

      {/* Auto-Generated Insights Banner */}
      <div className="glass-card p-4 border border-secondary/30 bg-secondary/5 space-y-2">
        <div className="flex items-center gap-2 text-secondary font-semibold text-xs uppercase tracking-wider">
          <Sparkles size={15} /> Automated Spending Insights
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
          {insights.map((ins, i) => (
            <div key={i} className="p-2.5 rounded-input bg-surface/80 border border-border-card text-xs text-text-primary">
              {ins}
            </div>
          ))}
        </div>
      </div>

      {/* Month-over-Month Comparison Metric */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card p-4">
          <span className="text-xs text-text-muted uppercase tracking-wider block">Period Total Spent</span>
          <p className="font-mono text-2xl font-bold text-text-primary mt-1">{sym}{currentTotal.toLocaleString('en-IN')}</p>
        </div>
        <div className="glass-card p-4">
          <span className="text-xs text-text-muted uppercase tracking-wider block">Previous Month</span>
          <p className="font-mono text-2xl font-bold text-text-muted mt-1">{sym}{prevTotal.toLocaleString('en-IN')}</p>
        </div>
        <div className="glass-card p-4">
          <span className="text-xs text-text-muted uppercase tracking-wider block">MoM Variation</span>
          <div className="flex items-center gap-1.5 mt-1">
            {momPctChange >= 0 ? (
              <ArrowUpRight size={20} className="text-danger" />
            ) : (
              <ArrowDownRight size={20} className="text-success" />
            )}
            <span className={`font-mono text-2xl font-bold ${momPctChange >= 0 ? 'text-danger' : 'text-success'}`}>
              {Math.abs(momPctChange).toFixed(1)}%
            </span>
            <span className="text-xs text-text-muted ml-1">{momPctChange >= 0 ? 'increase' : 'decrease'}</span>
          </div>
        </div>
      </div>

      {/* Charts Row 1: Donut Share + Category vs Budget Bars */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Donut Chart */}
        <div className="lg:col-span-5 glass-card p-5">
          <h2 className="font-heading font-semibold text-sm text-text-primary mb-3">Category Distribution</h2>
          <ResponsiveContainer width="100%" height={260}>
            <PieChart>
              <Pie
                data={donutData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={95}
                paddingAngle={3}
              >
                {donutData.map(entry => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ background: '#121829', border: '1px solid #263052', borderRadius: 8, fontSize: 12 }}
                formatter={(v: any) => [`${sym}${Number(v || 0).toLocaleString('en-IN')}`, 'Spent']}
              />
            </PieChart>
          </ResponsiveContainer>

          <div className="grid grid-cols-2 gap-2 mt-2 max-h-32 overflow-y-auto">
            {donutData.map(item => (
              <div key={item.name} className="flex items-center gap-2 text-xs">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-text-muted truncate">{item.name}</span>
                <span className="font-mono font-bold text-text-primary ml-auto">{sym}{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Bar Chart: Spent vs Budget */}
        <div className="lg:col-span-7 glass-card p-5">
          <h2 className="font-heading font-semibold text-sm text-text-primary mb-3">Category Spend vs Limits</h2>
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={barData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#263052" opacity={0.6} />
              <XAxis dataKey="category" stroke="#94A3B8" fontSize={10} tickLine={false} />
              <YAxis stroke="#94A3B8" fontSize={10} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={{ background: '#121829', border: '1px solid #263052', borderRadius: 8, fontSize: 12 }}
                formatter={(v: any) => [`${sym}${Number(v || 0).toLocaleString('en-IN')}`, '']}
              />
              <Legend wrapperStyle={{ fontSize: 11 }} />
              <Bar dataKey="spent" name="Spent" fill="#7C5CFF" radius={[4, 4, 0, 0]} />
              <Bar dataKey="limit" name="Budget Limit" fill="#22D3EE" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Weekday vs Weekend Comparison Chart */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card p-5">
          <h2 className="font-heading font-semibold text-sm text-text-primary mb-3">Weekday vs Weekend Spend</h2>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={weekdayWeekendData} layout="vertical" margin={{ top: 10, right: 20, left: 40, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#263052" opacity={0.6} />
              <XAxis type="number" stroke="#94A3B8" fontSize={10} tickFormatter={(v) => `${(v / 1000).toFixed(0)}k`} />
              <YAxis type="category" dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{ background: '#121829', border: '1px solid #263052', borderRadius: 8, fontSize: 12 }}
                formatter={(v: any) => [`${sym}${Number(v || 0).toLocaleString('en-IN')}`, '']}
              />
              <Bar dataKey="total" radius={[0, 4, 4, 0]}>
                {weekdayWeekendData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* GitHub-style Heatmap Calendar of Daily Spend */}
        <div className="glass-card p-5">
          <h2 className="font-heading font-semibold text-sm text-text-primary mb-1">Daily Spend Heatmap</h2>
          <p className="text-[11px] text-text-muted mb-3">Spending intensity for {format(today, 'MMMM yyyy')}</p>

          <div className="grid grid-cols-7 gap-1.5 text-center">
            {heatmapDays.map(hd => {
              const intensity = hd.spend === 0 ? 'bg-surface' : hd.spend < 500 ? 'bg-primary/30' : hd.spend < 1500 ? 'bg-primary/60' : 'bg-primary';
              return (
                <div
                  key={hd.date}
                  title={`${hd.date}: ${sym}${hd.spend}`}
                  className={`h-8 rounded p-1 flex flex-col justify-between text-[10px] border border-border-card/40 ${intensity}`}
                >
                  <span className="text-text-muted">{hd.day}</span>
                  {hd.spend > 0 && <span className="font-mono text-[8px] font-bold text-white">{sym}{(hd.spend / 1000).toFixed(0)}k</span>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
