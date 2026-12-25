import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { format } from 'date-fns';
import {
  Bookmark, Clock, ShoppingBag, Trash2, CheckCircle2, AlertTriangle,
  HelpCircle, ShieldCheck, Plus, Sparkles, X, ArrowRight
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { calculateSafeToSpend, runSimulator, hoursOfWork, isCooldownExpired } from '@/utils/calculations';
import { CATEGORIES, CATEGORY_COLORS, CATEGORY_EMOJIS, CURRENCY_SYMBOLS } from '@/constants';
import { toast } from '@/components/ui/Toast';
import type { Category, Expense, WishlistItem, WishlistCooldown } from '@/types';

export default function WishlistPage() {
  const { wishlist, budgets, expenses, bills, settings, user, addWishlistItem, updateWishlistItem, deleteWishlistItem, addExpense } = useAppStore();
  const [showAddModal, setShowAddModal] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('Shopping');
  const [cooldownHours, setCooldownHours] = useState<WishlistCooldown>(48);

  // Live timer tick for cooldowns
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);

  const today = new Date();
  const currentMonth = format(today, 'yyyy-MM');
  const budget = budgets[currentMonth] ?? null;
  const sym = CURRENCY_SYMBOLS[settings.currency] ?? '₹';

  // Metrics for "Impulse Purchases Avoided"
  const removedItems = wishlist.filter(w => w.status === 'removed');
  const impulseSavedTotal = removedItems.reduce((sum, item) => sum + item.amount, 0);

  const activeWaiting = wishlist.filter(w => w.status === 'waiting');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!name.trim() || !amount || parseFloat(amount) <= 0) {
      toast('Please enter valid item details', 'warning');
      return;
    }

    const newItem: WishlistItem = {
      id: `wish_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      userId: user.id,
      name: name.trim(),
      amount: parseFloat(amount),
      category,
      cooldownDurationHours: cooldownHours,
      cooldownExpiresAt: Date.now() + cooldownHours * 3600 * 1000,
      status: 'waiting',
      createdAt: new Date().toISOString(),
    };

    addWishlistItem(newItem);
    toast(`Added "${name}" with a ${cooldownHours}h cooling period`, 'success');
    setName('');
    setAmount('');
    setShowAddModal(false);
  };

  const handleBuy = (item: WishlistItem) => {
    if (!user) return;
    const exp: Expense = {
      id: `exp_wish_${item.id}`,
      userId: user.id,
      amount: item.amount,
      category: item.category,
      date: new Date().toISOString(),
      paymentMethod: 'UPI',
      notes: `Wishlist: ${item.name}`,
      tags: ['wishlist-purchased'],
      isRecurring: false,
      createdAt: new Date().toISOString(),
    };
    addExpense(exp);
    updateWishlistItem({ ...item, status: 'bought', updatedAt: new Date().toISOString() });
    toast(`Purchased "${item.name}" and recorded expense ✓`, 'success');
  };

  const handleRemove = (item: WishlistItem) => {
    updateWishlistItem({ ...item, status: 'removed', updatedAt: new Date().toISOString() });
    toast(`Impulse avoided! Saved ${sym}${item.amount.toLocaleString('en-IN')}`, 'info');
  };

  const formatRemainingTime = (expiresAt: number) => {
    const diffMs = expiresAt - now;
    if (diffMs <= 0) return 'Cooldown Expired';
    const totalSecs = Math.floor(diffMs / 1000);
    const hours = Math.floor(totalSecs / 3600);
    const mins = Math.floor((totalSecs % 3600) / 60);
    const secs = totalSecs % 60;
    return `${hours}h ${mins}m ${secs}s`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Wishlist & Anti-Impulse Cooldown</h1>
          <p className="text-xs text-text-muted mt-1">
            Enforce a cooling-off period before big discretionary purchases to eliminate impulse spending.
          </p>
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn-primary text-xs py-2 px-4 flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus size={15} /> Add Wishlist Item
        </button>
      </div>

      {/* Impulse Metrics Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-card p-4 border border-success/30 bg-success/5">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-text-muted uppercase tracking-wider">Money Saved by Waiting</span>
            <ShieldCheck size={16} className="text-success" />
          </div>
          <p className="font-mono text-2xl font-bold text-success">
            {sym}{impulseSavedTotal.toLocaleString('en-IN')}
          </p>
          <p className="text-[11px] text-text-muted mt-1">Discretionary purchases you reconsidered</p>
        </div>

        <div className="glass-card p-4 border border-border-card">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-text-muted uppercase tracking-wider">Impulse Purchases Avoided</span>
            <Sparkles size={16} className="text-secondary" />
          </div>
          <p className="font-mono text-2xl font-bold text-text-primary">
            {removedItems.length} items
          </p>
          <p className="text-[11px] text-text-muted mt-1">Cooling periods that prevented regrets</p>
        </div>

        <div className="glass-card p-4 border border-border-card">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs font-semibold text-text-muted uppercase tracking-wider">Currently in Cooldown</span>
            <Clock size={16} className="text-warning" />
          </div>
          <p className="font-mono text-2xl font-bold text-text-primary">
            {activeWaiting.length} items
          </p>
          <p className="text-[11px] text-text-muted mt-1">Active cooling timers running</p>
        </div>
      </div>

      {/* Wishlist Items List */}
      <div className="space-y-4">
        <h2 className="font-heading font-semibold text-sm text-text-primary">Active Items</h2>

        {activeWaiting.length === 0 ? (
          <div className="glass-card p-12 text-center space-y-3">
            <Bookmark size={36} className="mx-auto text-text-muted opacity-40" />
            <p className="text-sm text-text-muted">No items in your cooldown wishlist right now.</p>
            <p className="text-xs text-text-muted">
              Add products you're tempted to buy to give yourself time to think.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {activeWaiting.map(item => {
              const expired = isCooldownExpired(item);
              const workHrs = hoursOfWork(item.amount, settings.hourlyWage);

              // Fresh Affordability Check
              const affCheck = runSimulator(item.amount, item.category, budget, expenses, bills, settings);

              return (
                <div
                  key={item.id}
                  className={`glass-card p-5 border transition-all ${
                    expired ? 'border-primary/50 bg-primary/5 shadow-glow-sm' : 'border-border-card'
                  }`}
                >
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2">
                        <span className="font-heading font-semibold text-base text-text-primary">
                          {item.name}
                        </span>
                        <span
                          className="text-[10px] px-2 py-0.5 rounded-full border"
                          style={{
                            borderColor: `${CATEGORY_COLORS[item.category]}40`,
                            backgroundColor: `${CATEGORY_COLORS[item.category]}15`,
                            color: CATEGORY_COLORS[item.category],
                          }}
                        >
                          {CATEGORY_EMOJIS[item.category]} {item.category}
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs text-text-muted">
                        <span className="flex items-center gap-1 font-mono text-warning">
                          <Clock size={12} /> {formatRemainingTime(item.cooldownExpiresAt)}
                        </span>
                        {workHrs && (
                          <span className="bg-surface px-2 py-0.5 rounded border border-border-card font-mono">
                            ≈ {workHrs} hours of work
                          </span>
                        )}
                        {affCheck.percentOfSafeToSpend !== undefined && (
                          <span className="bg-surface px-2 py-0.5 rounded border border-border-card font-mono">
                            ≈ {affCheck.percentOfSafeToSpend.toFixed(0)}% of safe spend
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center justify-between lg:justify-end gap-4">
                      <span className="font-mono text-xl font-bold text-text-primary">
                        {sym}{item.amount.toLocaleString('en-IN')}
                      </span>

                      <div className="flex items-center gap-2">
                        {expired ? (
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-semibold text-secondary mr-2">
                              Still want it?
                            </span>
                            <button
                              onClick={() => handleBuy(item)}
                              className="btn-primary text-xs py-2 px-3 flex items-center gap-1"
                            >
                              <ShoppingBag size={13} /> Buy
                            </button>
                            <button
                              onClick={() => handleRemove(item)}
                              className="btn-secondary text-xs py-2 px-3 text-success hover:bg-success hover:text-white"
                            >
                              Skip (Avoid)
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleRemove(item)}
                            className="p-2 text-text-muted hover:text-danger rounded-input hover:bg-white/5"
                            title="Remove without buying"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Fresh Affordability Status Badge */}
                  <div className="mt-3 pt-3 border-t border-border-card/50 flex items-center justify-between text-xs">
                    <span className="text-text-muted flex items-center gap-1.5">
                      {affCheck.verdict === 'safe' ? (
                        <CheckCircle2 size={13} className="text-success" />
                      ) : (
                        <AlertTriangle size={13} className="text-warning" />
                      )}
                      <span>Affordability Verdict: <strong className="text-text-primary capitalize">{affCheck.verdict.replace('_', ' ')}</strong></span>
                    </span>
                    <span className="text-text-muted font-mono">
                      Safe spend after: {sym}{affCheck.remainingAfter.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass-card p-6 w-full max-w-md border border-border-card space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-base text-text-primary">
                Add to Anti-Impulse Wishlist
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-text-muted hover:text-text-primary p-1">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-text-muted mb-1 block">Item Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="input-field text-sm"
                  placeholder='e.g., "Smartwatch", "Sneakers"'
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-text-muted mb-1 block">Price ({sym})</label>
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
              </div>

              <div>
                <label className="text-xs font-medium text-text-muted mb-1 block">Cooldown Period</label>
                <select
                  value={cooldownHours}
                  onChange={e => setCooldownHours(parseInt(e.target.value, 10) as WishlistCooldown)}
                  className="input-field text-sm bg-surface"
                >
                  <option value={24}>24 hours</option>
                  <option value={48}>48 hours (Recommended)</option>
                  <option value={168}>7 days (For big purchases)</option>
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="btn-secondary text-xs flex-1 py-2.5">
                  Cancel
                </button>
                <button type="submit" className="btn-primary text-xs flex-1 py-2.5">
                  Start Cooldown
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
