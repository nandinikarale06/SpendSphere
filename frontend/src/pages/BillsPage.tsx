import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format, parseISO, isSameDay, getDaysInMonth, startOfMonth, endOfMonth, eachDayOfInterval } from 'date-fns';
import {
  FileText, Plus, CheckCircle2, Clock, AlertCircle, Trash2, Edit2,
  Calendar as CalendarIcon, Info, ChevronLeft, ChevronRight, X, ArrowUpRight
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { calculateSafeToSpend, formatCurrency } from '@/utils/calculations';
import { CATEGORIES, CATEGORY_COLORS, CATEGORY_EMOJIS, CURRENCY_SYMBOLS } from '@/constants';
import { toast } from '@/components/ui/Toast';
import type { Bill, BillRecurrence, Category, Expense } from '@/types';

export default function BillsPage() {
  const { bills, budgets, expenses, settings, user, addBill, updateBill, deleteBill, addExpense } = useAppStore();
  const [showModal, setShowModal] = useState(false);
  const [editingBill, setEditingBill] = useState<Bill | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);
  const [showExplainer, setShowExplainer] = useState(false);
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<Date>(new Date());

  // Form State
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [category, setCategory] = useState<Category>('Bills');
  const [recurrence, setRecurrence] = useState<BillRecurrence>('monthly');
  const [reminderDays, setReminderDays] = useState(3);
  const [notes, setNotes] = useState('');

  const today = new Date();
  const currentMonth = format(today, 'yyyy-MM');
  const budget = budgets[currentMonth] ?? null;
  const sym = CURRENCY_SYMBOLS[settings.currency] ?? '₹';

  const safeBreakdown = calculateSafeToSpend(budget, expenses, bills, settings, today);

  const openAdd = () => {
    setEditingBill(null);
    setName('');
    setAmount('');
    setDueDate(format(new Date(), 'yyyy-MM-dd'));
    setCategory('Bills');
    setRecurrence('monthly');
    setReminderDays(3);
    setNotes('');
    setShowModal(true);
  };

  const openEdit = (bill: Bill) => {
    setEditingBill(bill);
    setName(bill.name);
    setAmount(bill.amount.toString());
    setDueDate(bill.dueDate);
    setCategory(bill.category);
    setRecurrence(bill.recurrence);
    setReminderDays(bill.reminderDays);
    setNotes(bill.notes || '');
    setShowModal(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!name.trim() || !amount || parseFloat(amount) <= 0) {
      toast('Please enter a valid bill name and amount', 'warning');
      return;
    }

    if (editingBill) {
      const updated: Bill = {
        ...editingBill,
        name: name.trim(),
        amount: parseFloat(amount),
        dueDate,
        category,
        recurrence,
        reminderDays,
        notes: notes.trim(),
        updatedAt: new Date().toISOString(),
      };
      updateBill(updated);
      toast('Bill updated successfully', 'success');
    } else {
      const newBill: Bill = {
        id: `bill_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        userId: user.id,
        name: name.trim(),
        amount: parseFloat(amount),
        dueDate,
        category,
        recurrence,
        reminderDays,
        status: 'unpaid',
        notes: notes.trim(),
        createdAt: new Date().toISOString(),
      };
      addBill(newBill);
      toast('Bill added successfully', 'success');
    }
    setShowModal(false);
  };

  const handleTogglePaid = (bill: Bill) => {
    if (!user) return;
    const isNowPaid = bill.status === 'unpaid';

    if (isNowPaid) {
      // Create linked expense
      const linkedExpense: Expense = {
        id: `exp_bill_${bill.id}`,
        userId: user.id,
        amount: bill.amount,
        category: bill.category,
        date: new Date().toISOString(),
        paymentMethod: 'UPI',
        notes: `Paid bill: ${bill.name}`,
        tags: ['bill-payment'],
        isRecurring: bill.recurrence !== 'none',
        recurringFrequency: bill.recurrence === 'monthly' ? 'monthly' : null,
        billId: bill.id,
        createdAt: new Date().toISOString(),
      };
      addExpense(linkedExpense);
      updateBill({ ...bill, status: 'paid', linkedExpenseId: linkedExpense.id });
      toast(`Marked "${bill.name}" as paid and recorded expense`, 'success');
    } else {
      updateBill({ ...bill, status: 'unpaid', linkedExpenseId: null });
      toast(`Marked "${bill.name}" as unpaid`, 'info');
    }
  };

  // Calendar dates for current month
  const monthStart = startOfMonth(today);
  const monthEnd = endOfMonth(today);
  const daysInMonthList = eachDayOfInterval({ start: monthStart, end: monthEnd });

  // Get bills for a given day
  const getBillsForDay = (day: Date) => {
    const dayStr = format(day, 'yyyy-MM-dd');
    return bills.filter(b => b.dueDate === dayStr);
  };

  const selectedDayBills = getBillsForDay(selectedCalendarDay);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Bills & Safe-To-Spend</h1>
          <p className="text-xs text-text-muted mt-1">
            Track commitments, prevent bill surprise, and see exactly what is safe to spend.
          </p>
        </div>
        <button onClick={openAdd} className="btn-primary text-xs py-2 px-4 flex items-center gap-1.5 self-start sm:self-auto">
          <Plus size={15} /> Add New Bill
        </button>
      </div>

      {/* Safe-To-Spend Banner (Build 1 Core Requirement) */}
      <div className={`glass-card p-5 border ${safeBreakdown.isShortfall ? 'border-danger/40 bg-danger/5' : 'border-primary/30 bg-primary/5'}`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-text-muted">Safe-To-Spend This Month</span>
              <button onClick={() => setShowExplainer(v => !v)} className="text-primary hover:text-secondary text-xs flex items-center gap-1">
                <Info size={13} /> Why this number?
              </button>
            </div>
            <div className="flex items-baseline gap-3 mt-1">
              <span className={`font-mono text-3xl font-bold ${safeBreakdown.isShortfall ? 'text-danger' : 'text-success'}`}>
                {sym}{safeBreakdown.safeToSpend.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </span>
              {safeBreakdown.isShortfall && (
                <span className="text-xs font-semibold text-danger bg-danger/10 px-2 py-0.5 rounded-full border border-danger/30">
                  ⚠️ Budget Shortfall
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="bg-surface/80 p-2.5 rounded-input border border-border-card">
              <span className="text-text-muted block">Budget Limit</span>
              <span className="font-mono font-bold text-text-primary">{sym}{safeBreakdown.monthlyBudget.toLocaleString('en-IN')}</span>
            </div>
            <div className="bg-surface/80 p-2.5 rounded-input border border-border-card">
              <span className="text-text-muted block">Unpaid Bills</span>
              <span className="font-mono font-bold text-warning">{sym}{safeBreakdown.unpaidBillsDueThisMonth.toLocaleString('en-IN')}</span>
            </div>
            <div className="bg-surface/80 p-2.5 rounded-input border border-border-card">
              <span className="text-text-muted block">Savings Reserve</span>
              <span className="font-mono font-bold text-secondary">{sym}{safeBreakdown.savingsReserve.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Explainability Breakdown Panel */}
        <AnimatePresence>
          {showExplainer && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 pt-4 border-t border-border-card/60 text-xs text-text-muted space-y-2 overflow-hidden"
            >
              <p className="font-semibold text-text-primary">Formula for Safe-To-Spend:</p>
              <div className="p-3 bg-surface rounded-input font-mono text-[11px] text-text-primary border border-border-card">
                Safe-To-Spend = Monthly Budget ({sym}{safeBreakdown.monthlyBudget}) − Spent So Far ({sym}{safeBreakdown.spentSoFar}) − Unpaid Bills ({sym}{safeBreakdown.unpaidBillsDueThisMonth}) − Savings Reserve ({sym}{safeBreakdown.savingsReserve})
              </div>
              <p>
                ✓ Paid bills and bills already recorded as expenses are never double-counted.
                <br />
                ✓ If Safe-To-Spend is negative, you have scheduled commitments exceeding your available monthly budget.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Grid: Calendar View + Bills List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Interactive Month Calendar of Bills */}
        <div className="lg:col-span-5 glass-card p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading font-semibold text-sm text-text-primary flex items-center gap-2">
              <CalendarIcon size={16} className="text-primary" /> {format(today, 'MMMM yyyy')} Bills Calendar
            </h2>
            <span className="text-[11px] text-text-muted">Click day to view</span>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-text-muted mb-2">
            <span>Su</span><span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {/* Pad blank days */}
            {Array.from({ length: monthStart.getDay() }).map((_, i) => (
              <div key={`blank-${i}`} className="h-10 rounded-input opacity-20" />
            ))}

            {daysInMonthList.map(day => {
              const dayBills = getBillsForDay(day);
              const isSelected = isSameDay(day, selectedCalendarDay);
              const isCurrent = isSameDay(day, today);

              // Status color for dot
              const hasOverdue = dayBills.some(b => b.status === 'unpaid' && day < today && !isSameDay(day, today));
              const hasUnpaid = dayBills.some(b => b.status === 'unpaid');
              const hasPaid = dayBills.length > 0 && dayBills.every(b => b.status === 'paid');

              let badgeColor = '';
              if (hasOverdue) badgeColor = 'bg-danger';
              else if (hasUnpaid) badgeColor = 'bg-warning';
              else if (hasPaid) badgeColor = 'bg-success';

              return (
                <button
                  key={day.toISOString()}
                  onClick={() => setSelectedCalendarDay(day)}
                  className={`h-10 rounded-input p-1 flex flex-col items-center justify-between text-xs transition-all relative ${
                    isSelected
                      ? 'bg-primary/20 border border-primary text-primary font-bold'
                      : isCurrent
                      ? 'bg-surface border border-secondary text-secondary'
                      : 'hover:bg-white/5 text-text-muted'
                  }`}
                >
                  <span>{format(day, 'd')}</span>
                  {dayBills.length > 0 && (
                    <div className="flex gap-0.5 items-center">
                      <span className={`w-1.5 h-1.5 rounded-full ${badgeColor}`} />
                      {dayBills.length > 1 && (
                        <span className="text-[9px] font-mono leading-none">{dayBills.length}</span>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          {/* Selected Day Bills Drawer */}
          <div className="mt-4 pt-3 border-t border-border-card">
            <span className="text-xs font-semibold text-text-primary block mb-2">
              Bills due on {format(selectedCalendarDay, 'MMMM d, yyyy')}:
            </span>
            {selectedDayBills.length === 0 ? (
              <p className="text-xs text-text-muted">No bills due on this date.</p>
            ) : (
              <div className="space-y-1.5">
                {selectedDayBills.map(b => (
                  <div key={b.id} className="p-2 rounded-input bg-surface border border-border-card flex items-center justify-between text-xs">
                    <span className="font-medium text-text-primary">{b.name}</span>
                    <span className="font-mono font-bold text-primary">{sym}{b.amount}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Full Bills CRUD List */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-heading font-semibold text-sm text-text-primary">
              All Bills ({bills.length})
            </h2>
            <div className="flex items-center gap-3 text-xs text-text-muted">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-success" /> Paid</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-warning" /> Unpaid</span>
            </div>
          </div>

          {bills.length === 0 ? (
            <div className="glass-card p-12 text-center space-y-3">
              <FileText size={36} className="mx-auto text-text-muted opacity-40" />
              <p className="text-sm text-text-muted">No bills added yet.</p>
              <button onClick={openAdd} className="btn-primary text-xs py-2 px-4">
                Add your first bill
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {bills.map(bill => {
                const isPaid = bill.status === 'paid';
                const dueObj = parseISO(bill.dueDate);
                const isOverdue = !isPaid && dueObj < today && !isSameDay(dueObj, today);

                return (
                  <div
                    key={bill.id}
                    className={`glass-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border transition-all ${
                      isPaid ? 'border-success/30 bg-success/5' : isOverdue ? 'border-danger/40 bg-danger/5' : 'border-border-card'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <button
                        onClick={() => handleTogglePaid(bill)}
                        title={isPaid ? 'Mark as unpaid' : 'Mark as paid (creates expense)'}
                        className={`p-1.5 rounded-full transition-colors mt-0.5 ${
                          isPaid ? 'text-success bg-success/20' : 'text-text-muted hover:text-success'
                        }`}
                      >
                        <CheckCircle2 size={18} />
                      </button>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`text-sm font-semibold ${isPaid ? 'line-through text-text-muted' : 'text-text-primary'}`}>
                            {bill.name}
                          </span>
                          <span
                            className="text-[10px] px-2 py-0.5 rounded-full border"
                            style={{
                              borderColor: `${CATEGORY_COLORS[bill.category]}40`,
                              backgroundColor: `${CATEGORY_COLORS[bill.category]}15`,
                              color: CATEGORY_COLORS[bill.category],
                            }}
                          >
                            {CATEGORY_EMOJIS[bill.category]} {bill.category}
                          </span>
                        </div>
                        <p className="text-xs text-text-muted mt-1 flex items-center gap-2">
                          <span>Due: {format(dueObj, 'MMM d, yyyy')}</span>
                          <span>·</span>
                          <span className="capitalize">{bill.recurrence}</span>
                          {isOverdue && <span className="text-danger font-bold">Overdue!</span>}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-4">
                      <span className="font-mono text-base font-bold text-text-primary">
                        {sym}{bill.amount.toLocaleString('en-IN')}
                      </span>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => openEdit(bill)}
                          className="p-1.5 text-text-muted hover:text-primary rounded-input hover:bg-white/5"
                        >
                          <Edit2 size={14} />
                        </button>
                        <button
                          onClick={() => setDeleteConfirmId(bill.id)}
                          className="p-1.5 text-text-muted hover:text-danger rounded-input hover:bg-white/5"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Bill Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass-card p-6 w-full max-w-md border border-border-card space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-base text-text-primary">
                {editingBill ? 'Edit Bill' : 'Add New Recurring Bill'}
              </h3>
              <button onClick={() => setShowModal(false)} className="text-text-muted hover:text-text-primary p-1">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-text-muted mb-1 block">Bill Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="input-field text-sm"
                  placeholder='e.g., "Electricity Bill", "Internet", "Rent"'
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-text-muted mb-1 block">Amount ({sym})</label>
                  <input
                    type="number"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    className="input-field font-mono text-sm font-bold"
                    placeholder="0"
                    min="1"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-text-muted mb-1 block">Due Date</label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={e => setDueDate(e.target.value)}
                    className="input-field text-sm"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-text-muted mb-1 block">Category</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value as Category)}
                    className="input-field text-sm bg-surface"
                  >
                    {CATEGORIES.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-text-muted mb-1 block">Recurrence</label>
                  <select
                    value={recurrence}
                    onChange={e => setRecurrence(e.target.value as BillRecurrence)}
                    className="input-field text-sm bg-surface"
                  >
                    <option value="none">One-time</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-medium text-text-muted mb-1 block">In-App Reminder</label>
                <select
                  value={reminderDays}
                  onChange={e => setReminderDays(parseInt(e.target.value, 10))}
                  className="input-field text-sm bg-surface"
                >
                  <option value={3}>3 days before due date</option>
                  <option value={1}>1 day before due date</option>
                  <option value={0}>On the same day</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-text-muted mb-1 block">Notes (Optional)</label>
                <input
                  type="text"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  className="input-field text-sm"
                  placeholder="e.g., Pay via GooglePay"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary text-xs flex-1 py-2.5">
                  Cancel
                </button>
                <button type="submit" className="btn-primary text-xs flex-1 py-2.5">
                  {editingBill ? 'Save Changes' : 'Create Bill'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass-card p-6 w-full max-w-sm border border-danger/30 space-y-4 text-center">
            <h3 className="font-heading font-bold text-base text-text-primary">Delete Bill?</h3>
            <p className="text-xs text-text-muted">
              Are you sure you want to delete this bill? This will update your Safe-To-Spend forecast.
            </p>
            <div className="flex gap-2">
              <button onClick={() => setDeleteConfirmId(null)} className="btn-secondary text-xs flex-1 py-2">
                Cancel
              </button>
              <button
                onClick={() => {
                  deleteBill(deleteConfirmId);
                  setDeleteConfirmId(null);
                  toast('Bill deleted', 'info');
                }}
                className="btn-primary bg-danger text-xs flex-1 py-2"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
