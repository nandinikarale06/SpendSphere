import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format, parseISO } from 'date-fns';
import {
  Plus, Search, Filter, Download, Trash2, Edit2, Copy,
  ArrowUpDown, Receipt, X, Check, Undo, RefreshCw, Upload, Sparkles,
  Calendar, CreditCard, Tag
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { CATEGORIES, CATEGORY_COLORS, CATEGORY_EMOJIS, PAYMENT_METHODS, CURRENCY_SYMBOLS } from '@/constants';
import { toast } from '@/components/ui/Toast';
import type { Category, Expense, PaymentMethod } from '@/types';

export default function ExpensesPage() {
  const { expenses, settings, user, addExpense, updateExpense, deleteExpense } = useAppStore();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedPayment, setSelectedPayment] = useState<string>('all');
  const [sortField, setSortField] = useState<'date' | 'amount'>('date');
  const [sortAsc, setSortAsc] = useState(false);

  // Modal State
  const [showModal, setShowModal] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [lastDeleted, setLastDeleted] = useState<Expense | null>(null);

  // Modal Form State
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('Food');
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('UPI');
  const [notes, setNotes] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurringFreq, setRecurringFreq] = useState<'daily' | 'weekly' | 'monthly'>('monthly');
  const [receiptBase64, setReceiptBase64] = useState<string | null>(null);

  const sym = CURRENCY_SYMBOLS[settings.currency] ?? '₹';

  // Natural Language Auto-parse in Modal
  const handleNLInput = (val: string) => {
    setNotes(val);
    const amtMatch = val.match(/\b\d+(\.\d+)?\b/);
    if (amtMatch && !amount) setAmount(amtMatch[0]);
    for (const cat of CATEGORIES) {
      if (val.toLowerCase().includes(cat.toLowerCase())) {
        setCategory(cat);
        break;
      }
    }
  };

  const openAdd = () => {
    setEditingExpense(null);
    setAmount('');
    setCategory('Food');
    setDate(format(new Date(), 'yyyy-MM-dd'));
    setPaymentMethod('UPI');
    setNotes('');
    setTagsInput('');
    setIsRecurring(false);
    setReceiptBase64(null);
    setShowModal(true);
  };

  const openEdit = (exp: Expense) => {
    setEditingExpense(exp);
    setAmount(exp.amount.toString());
    setCategory(exp.category);
    setDate(exp.date.slice(0, 10));
    setPaymentMethod(exp.paymentMethod);
    setNotes(exp.notes);
    setTagsInput(exp.tags?.join(', ') || '');
    setIsRecurring(exp.isRecurring);
    setRecurringFreq(exp.recurringFrequency || 'monthly');
    setReceiptBase64(exp.receiptUrl || null);
    setShowModal(true);
  };

  const handleDuplicate = (exp: Expense) => {
    if (!user) return;
    const dup: Expense = {
      ...exp,
      id: `exp_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      date: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    addExpense(dup);
    toast(`Duplicated "${exp.notes || exp.category}"`, 'success');
  };

  const handleDelete = (exp: Expense) => {
    deleteExpense(exp.id);
    setLastDeleted(exp);
    toast(`Deleted expense "${exp.notes || exp.category}"`, 'info');
  };

  const handleUndoDelete = () => {
    if (lastDeleted) {
      addExpense(lastDeleted);
      setLastDeleted(null);
      toast('Expense restored ✓', 'success');
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!amount || parseFloat(amount) <= 0) {
      toast('Please enter a valid amount', 'warning');
      return;
    }

    const tags = tagsInput.split(',').map(t => t.trim()).filter(Boolean);

    if (editingExpense) {
      const updated: Expense = {
        ...editingExpense,
        amount: parseFloat(amount),
        category,
        date: new Date(date).toISOString(),
        paymentMethod,
        notes: notes.trim(),
        tags,
        isRecurring,
        recurringFrequency: isRecurring ? recurringFreq : null,
        receiptUrl: receiptBase64,
        updatedAt: new Date().toISOString(),
      };
      updateExpense(updated);
      toast('Expense updated successfully', 'success');
    } else {
      const newExp: Expense = {
        id: `exp_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        userId: user.id,
        amount: parseFloat(amount),
        category,
        date: new Date(date).toISOString(),
        paymentMethod,
        notes: notes.trim(),
        tags,
        isRecurring,
        recurringFrequency: isRecurring ? recurringFreq : null,
        receiptUrl: receiptBase64,
        createdAt: new Date().toISOString(),
      };
      addExpense(newExp);
      toast('Expense recorded ✓', 'success');
    }
    setShowModal(false);
  };

  const handleReceiptFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setReceiptBase64(reader.result as string);
        toast('Receipt attached', 'info');
      };
      reader.readAsDataURL(file);
    }
  };

  // Filter & Sort
  const filteredExpenses = useMemo(() => {
    return expenses
      .filter(exp => {
        const matchesSearch =
          exp.notes.toLowerCase().includes(search.toLowerCase()) ||
          exp.category.toLowerCase().includes(search.toLowerCase()) ||
          exp.tags?.some(t => t.toLowerCase().includes(search.toLowerCase()));

        const matchesCat = selectedCategory === 'all' || exp.category === selectedCategory;
        const matchesPay = selectedPayment === 'all' || exp.paymentMethod === selectedPayment;

        return matchesSearch && matchesCat && matchesPay;
      })
      .sort((a, b) => {
        if (sortField === 'date') {
          return sortAsc
            ? a.date.localeCompare(b.date)
            : b.date.localeCompare(a.date);
        } else {
          return sortAsc ? a.amount - b.amount : b.amount - a.amount;
        }
      });
  }, [expenses, search, selectedCategory, selectedPayment, sortField, sortAsc]);

  const totalFilteredAmount = useMemo(() => {
    return filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
  }, [filteredExpenses]);

  // CSV Export
  const exportCSV = () => {
    const headers = ['Date', 'Category', 'Amount', 'Payment Method', 'Notes', 'Tags'];
    const rows = filteredExpenses.map(e => [
      e.date.slice(0, 10),
      e.category,
      e.amount,
      e.paymentMethod,
      `"${e.notes.replace(/"/g, '""')}"`,
      `"${(e.tags || []).join(', ')}"`,
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `SpendSphere_Expenses_${format(new Date(), 'yyyy-MM-dd')}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast('CSV downloaded', 'success');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Expenses Ledger</h1>
          <p className="text-xs text-text-muted mt-1">
            Complete transaction records with real-time categorisation and smart filtering.
          </p>
        </div>
        <div className="flex items-center gap-3 self-start sm:self-auto">
          <button onClick={exportCSV} className="btn-secondary text-xs py-2 px-3.5">
            <Download size={14} /> Export CSV
          </button>
          <button onClick={openAdd} className="btn-primary text-xs py-2 px-4 shadow-[0_0_20px_rgba(124,92,255,0.35)]">
            <Plus size={15} /> Add Expense
          </button>
        </div>
      </div>

      {/* Undo Toast Banner */}
      <AnimatePresence>
        {lastDeleted && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-3.5 bg-secondary/10 border border-secondary/30 rounded-xl flex items-center justify-between text-xs text-secondary shadow-[0_0_15px_rgba(34,211,238,0.15)]"
          >
            <span>Expense deleted: "{lastDeleted.notes || lastDeleted.category}" ({sym}{lastDeleted.amount.toLocaleString('en-IN')})</span>
            <button onClick={handleUndoDelete} className="font-bold underline flex items-center gap-1.5 hover:text-white transition-colors">
              <Undo size={13} /> Undo Deletion
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Filter / Search Bar (Dark Navy Glass Surface) */}
      <div className="glass-card p-5 space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          {/* Search Box */}
          <div className="sm:col-span-6 relative">
            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text-muted" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search expenses, notes, or tags..."
              className="input-field pl-10 text-xs"
            />
          </div>

          {/* Category Filter */}
          <div className="sm:col-span-3">
            <select
              value={selectedCategory}
              onChange={e => setSelectedCategory(e.target.value)}
              className="input-field text-xs"
            >
              <option value="all">All Categories</option>
              {CATEGORIES.map(cat => (
                <option key={cat} value={cat}>{CATEGORY_EMOJIS[cat]} {cat}</option>
              ))}
            </select>
          </div>

          {/* Payment Filter */}
          <div className="sm:col-span-3">
            <select
              value={selectedPayment}
              onChange={e => setSelectedPayment(e.target.value)}
              className="input-field text-xs"
            >
              <option value="all">All Payment Modes</option>
              {PAYMENT_METHODS.map(pay => (
                <option key={pay} value={pay}>{pay}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Filter Summary & Sort Controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-[rgba(148,163,184,0.1)] text-xs text-text-muted">
          <div className="flex items-center gap-3">
            <span>Showing <strong className="text-text-primary">{filteredExpenses.length}</strong> of {expenses.length} records</span>
            <span>·</span>
            <span>Total: <strong className="text-secondary font-mono">{sym}{totalFilteredAmount.toLocaleString('en-IN')}</strong></span>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] text-text-muted">Sort by:</span>
            <button
              onClick={() => {
                if (sortField === 'date') setSortAsc(!sortAsc);
                else { setSortField('date'); setSortAsc(false); }
              }}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                sortField === 'date'
                  ? 'bg-primary/20 text-primary border border-primary/30 font-semibold'
                  : 'hover:bg-white/[0.04] text-text-muted'
              }`}
            >
              Date {sortField === 'date' ? (sortAsc ? '↑' : '↓') : ''}
            </button>
            <button
              onClick={() => {
                if (sortField === 'amount') setSortAsc(!sortAsc);
                else { setSortField('amount'); setSortAsc(false); }
              }}
              className={`px-2.5 py-1 rounded-lg transition-all ${
                sortField === 'amount'
                  ? 'bg-primary/20 text-primary border border-primary/30 font-semibold'
                  : 'hover:bg-white/[0.04] text-text-muted'
              }`}
            >
              Amount {sortField === 'amount' ? (sortAsc ? '↑' : '↓') : ''}
            </button>
          </div>
        </div>
      </div>

      {/* Expenses Table / Cards */}
      {filteredExpenses.length === 0 ? (
        <div className="glass-card p-12 text-center space-y-3">
          <Receipt size={40} className="mx-auto text-text-muted/40" />
          <h3 className="font-heading font-semibold text-text-primary text-base">No transactions found</h3>
          <p className="text-xs text-text-muted max-w-sm mx-auto">
            Try adjusting your search filters or record a new expense to get started.
          </p>
          <button
            onClick={() => { setSearch(''); setSelectedCategory('all'); setSelectedPayment('all'); }}
            className="btn-secondary text-xs py-1.5 px-3 mt-2"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filteredExpenses.map((exp, i) => (
            <motion.div
              key={exp.id}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i * 0.02, 0.3) }}
              className="fintech-row p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 group"
            >
              {/* Left Item Details */}
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-base shrink-0 shadow-sm"
                  style={{
                    backgroundColor: `${CATEGORY_COLORS[exp.category]}18`,
                    border: `1px solid ${CATEGORY_COLORS[exp.category]}30`,
                    color: CATEGORY_COLORS[exp.category],
                  }}
                >
                  {CATEGORY_EMOJIS[exp.category]}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-text-primary truncate block">
                      {exp.notes || exp.category}
                    </span>
                    {exp.isRecurring && (
                      <span className="text-[10px] bg-secondary/10 text-secondary border border-secondary/20 px-1.5 py-0.2 rounded-full flex items-center gap-1 font-mono">
                        <RefreshCw size={10} /> recurring
                      </span>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-text-muted mt-0.5">
                    <span className="font-medium" style={{ color: CATEGORY_COLORS[exp.category] }}>
                      {exp.category}
                    </span>
                    <span>·</span>
                    <span className="font-mono text-[11px] text-text-muted">
                      {format(parseISO(exp.date), 'MMM d, yyyy')}
                    </span>
                    <span>·</span>
                    <span className="bg-surface/80 px-2 py-0.5 rounded-md border border-[rgba(148,163,184,0.12)] text-[10px] font-mono text-text-secondary">
                      {exp.paymentMethod}
                    </span>
                    {exp.tags && exp.tags.length > 0 && (
                      <div className="hidden md:flex items-center gap-1">
                        {exp.tags.slice(0, 3).map(t => (
                          <span key={t} className="text-[10px] text-text-muted/80 font-mono bg-white/[0.02] px-1.5 py-0.2 rounded">
                            #{t}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Monetary Amount & Actions */}
              <div className="flex items-center justify-between sm:justify-end gap-5">
                <span className="font-mono text-base font-bold text-text-primary tracking-tight">
                  {sym}{exp.amount.toLocaleString('en-IN')}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleDuplicate(exp)}
                    className="p-1.5 text-text-muted hover:text-secondary rounded-lg hover:bg-white/[0.06] transition-colors"
                    title="Duplicate Expense"
                  >
                    <Copy size={14} />
                  </button>
                  <button
                    onClick={() => openEdit(exp)}
                    className="p-1.5 text-text-muted hover:text-primary rounded-lg hover:bg-white/[0.06] transition-colors"
                    title="Edit Expense"
                  >
                    <Edit2 size={14} />
                  </button>
                  <button
                    onClick={() => handleDelete(exp)}
                    className="p-1.5 text-text-muted hover:text-danger rounded-lg hover:bg-white/[0.06] transition-colors"
                    title="Delete Expense"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Add / Edit Expense Drawer Modal (Dark Navy Surface) */}
      <AnimatePresence>
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="glass-card-elevated p-6 w-full max-w-lg border border-primary/30 space-y-4 max-h-[92vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between pb-2 border-b border-[rgba(148,163,184,0.12)]">
                <div>
                  <h3 className="font-heading font-bold text-base text-text-primary">
                    {editingExpense ? 'Edit Transaction' : 'Record New Expense'}
                  </h3>
                  <p className="text-xs text-text-muted">Enter details manually or use natural language parsing</p>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="text-text-muted hover:text-text-primary p-1.5 rounded-lg hover:bg-white/5"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleSave} className="space-y-4">
                {/* Natural Language Assistant Input */}
                <div>
                  <label className="text-xs font-semibold text-text-muted mb-1.5 flex items-center gap-1.5">
                    <Sparkles size={13} className="text-primary" /> Description or Natural Language Input
                  </label>
                  <input
                    type="text"
                    value={notes}
                    onChange={e => handleNLInput(e.target.value)}
                    placeholder='e.g., "Swiggy Pizza 450" or "Uber to college 120"'
                    className="input-field text-sm"
                  />
                  <span className="text-[10px] text-text-muted mt-1 block font-mono">
                    Type item, amount, and category to auto-populate fields
                  </span>
                </div>

                {/* Amount Large Input */}
                <div>
                  <label className="text-xs font-semibold text-text-muted mb-1.5 block">Amount ({sym})</label>
                  <input
                    type="number"
                    step="any"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="input-field font-mono text-2xl font-bold text-text-primary"
                    required
                  />
                </div>

                {/* Category Chips Picker */}
                <div>
                  <label className="text-xs font-semibold text-text-muted mb-1.5 block">Category</label>
                  <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map(cat => (
                      <button
                        type="button"
                        key={cat}
                        onClick={() => setCategory(cat)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-medium border flex items-center gap-1.5 transition-all ${
                          category === cat
                            ? 'border-primary bg-primary/25 text-white shadow-[0_0_15px_rgba(124,92,255,0.25)]'
                            : 'border-[rgba(148,163,184,0.16)] bg-surface text-text-muted hover:border-primary/40'
                        }`}
                      >
                        <span>{CATEGORY_EMOJIS[cat]}</span> {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Date & Payment Method */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-text-muted mb-1.5 block">Date</label>
                    <input
                      type="date"
                      value={date}
                      onChange={e => setDate(e.target.value)}
                      className="input-field text-xs"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-text-muted mb-1.5 block">Payment Method</label>
                    <select
                      value={paymentMethod}
                      onChange={e => setPaymentMethod(e.target.value as PaymentMethod)}
                      className="input-field text-xs"
                    >
                      {PAYMENT_METHODS.map(pay => (
                        <option key={pay} value={pay}>{pay}</option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Tags */}
                <div>
                  <label className="text-xs font-semibold text-text-muted mb-1.5 block">Tags (comma separated)</label>
                  <input
                    type="text"
                    value={tagsInput}
                    onChange={e => setTagsInput(e.target.value)}
                    placeholder="e.g., college, weekend, dinner"
                    className="input-field text-xs"
                  />
                </div>

                {/* Recurring Toggle */}
                <div className="p-3.5 rounded-xl bg-surface border border-[rgba(148,163,184,0.16)] flex items-center justify-between">
                  <div>
                    <span className="text-xs font-semibold text-text-primary block">Recurring Subscription</span>
                    <span className="text-[11px] text-text-muted">Repeats on a scheduled cycle</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={isRecurring}
                    onChange={e => setIsRecurring(e.target.checked)}
                    className="accent-primary w-4 h-4 cursor-pointer"
                  />
                </div>

                {/* Receipt Upload */}
                <div>
                  <label className="text-xs font-semibold text-text-muted mb-1.5 block">Receipt Attachment (Optional)</label>
                  <div className="flex items-center gap-3">
                    <label className="btn-secondary text-xs py-2 px-3.5 cursor-pointer">
                      <Upload size={14} /> Attach Receipt
                      <input type="file" accept="image/*" onChange={handleReceiptFile} className="hidden" />
                    </label>
                    {receiptBase64 && (
                      <span className="text-xs text-success flex items-center gap-1 font-mono">
                        <Check size={14} /> Receipt Attached
                      </span>
                    )}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2.5 pt-3 border-t border-[rgba(148,163,184,0.12)]">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="btn-secondary text-xs flex-1 py-2.5"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="btn-primary text-xs flex-1 py-2.5">
                    {editingExpense ? 'Save Changes' : 'Record Transaction'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
