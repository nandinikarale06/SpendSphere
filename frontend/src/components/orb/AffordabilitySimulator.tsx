import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ShoppingBag, Bookmark, CheckCircle, AlertTriangle, XCircle, Clock } from 'lucide-react';
import { CATEGORIES, CATEGORY_EMOJIS, CURRENCY_SYMBOLS } from '@/constants';
import { runSimulator } from '@/utils/calculations';
import { useAppStore } from '@/store/useAppStore';
import { format } from 'date-fns';
import { toast } from '@/components/ui/Toast';
import type { Category, Expense, WishlistItem, WishlistCooldown } from '@/types';

interface AffordabilitySimulatorProps {
  onClose?: () => void;
  onSimulate?: (amount: number) => void;
}

const COOLDOWN_OPTIONS: { label: string; value: WishlistCooldown }[] = [
  { label: '24 hours', value: 24 },
  { label: '48 hours', value: 48 },
  { label: '7 days', value: 168 },
];

export default function AffordabilitySimulator({ onClose, onSimulate }: AffordabilitySimulatorProps) {
  const { expenses, budgets, bills, settings, user, addExpense, addWishlistItem } = useAppStore();
  const [itemName, setItemName] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<Category>('Shopping');
  const [cooldown, setCooldown] = useState<WishlistCooldown>(48);
  const [result, setResult] = useState<ReturnType<typeof runSimulator> | null>(null);
  const [showWishlistOpts, setShowWishlistOpts] = useState(false);

  const month = format(new Date(), 'yyyy-MM');
  const budget = budgets[month] ?? null;
  const sym = CURRENCY_SYMBOLS[settings.currency] ?? '₹';

  useEffect(() => {
    const num = parseFloat(amount);
    if (num > 0) {
      const res = runSimulator(num, category, budget, expenses, bills, settings);
      setResult(res);
      onSimulate?.(num);
    } else {
      setResult(null);
      onSimulate?.(0);
    }
  }, [amount, category, budget, expenses, bills, settings]);

  const handleBuy = () => {
    if (!user) { toast('Please sign in to save expenses', 'warning'); return; }
    if (!itemName.trim() || !amount) { toast('Please enter item name and amount', 'warning'); return; }
    const expense: Expense = {
      id: `exp_${Date.now()}`,
      userId: user.id,
      amount: parseFloat(amount),
      category,
      date: new Date().toISOString(),
      paymentMethod: 'UPI',
      notes: itemName,
      tags: ['simulator-buy'],
      isRecurring: false,
      createdAt: new Date().toISOString(),
    };
    addExpense(expense);
    toast(`Added "${itemName}" as expense ✓`, 'success');
    setItemName(''); setAmount(''); setResult(null); onSimulate?.(0);
    onClose?.();
  };

  const handleAddToWishlist = () => {
    if (!user) { toast('Please sign in to add to wishlist', 'warning'); return; }
    if (!itemName.trim() || !amount) { toast('Please enter item name and amount', 'warning'); return; }
    const item: WishlistItem = {
      id: `wish_${Date.now()}`,
      userId: user.id,
      name: itemName,
      amount: parseFloat(amount),
      category,
      cooldownDurationHours: cooldown,
      cooldownExpiresAt: Date.now() + cooldown * 3600 * 1000,
      status: 'waiting',
      createdAt: new Date().toISOString(),
    };
    addWishlistItem(item);
    toast(`Added to wishlist with ${cooldown}h cooling period 🕒`, 'info');
    setShowWishlistOpts(false); setItemName(''); setAmount(''); setResult(null); onSimulate?.(0);
    onClose?.();
  };

  const handleNLInput = (val: string) => {
    setItemName(val);
    const amtMatch = val.match(/\b\d+(\.\d+)?\b/);
    if (amtMatch) setAmount(amtMatch[0]);
    for (const cat of CATEGORIES) {
      if (val.toLowerCase().includes(cat.toLowerCase())) {
        setCategory(cat);
        break;
      }
    }
  };

  const verdict = result?.verdict;
  const verdictConfig = {
    safe: { icon: CheckCircle, color: 'text-success', bg: 'bg-success/10 border-success/30', label: '✅ Safe to buy' },
    risky: { icon: AlertTriangle, color: 'text-warning', bg: 'bg-warning/10 border-warning/30', label: '⚠️ Risky purchase' },
    not_recommended: { icon: XCircle, color: 'text-danger', bg: 'bg-danger/10 border-danger/30', label: '❌ Not recommended' },
  };
  const vc = verdict ? verdictConfig[verdict] : null;

  return (
    <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6 w-full shadow-glow">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-heading font-bold text-lg text-text-primary">Can I Afford This?</h3>
          <p className="text-xs text-text-muted">Simulate the real-time impact on your Budget Orb</p>
        </div>
        {onClose && (
          <button onClick={onClose} className="text-text-muted hover:text-text-primary p-1 rounded-lg hover:bg-white/5">
            <X size={18} />
          </button>
        )}
      </div>

      <div className="space-y-4">
        <div>
          <label className="text-xs font-medium text-text-muted mb-1 block">Item description</label>
          <input
            value={itemName}
            onChange={e => handleNLInput(e.target.value)}
            className="input-field text-sm"
            placeholder='e.g., "Sony Headphones 4999" or "Dinner 600"'
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-medium text-text-muted mb-1 block">Amount ({sym})</label>
            <input
              type="number"
              value={amount}
              onChange={e => setAmount(e.target.value)}
              className="input-field font-mono text-lg font-bold"
              placeholder="0"
              min="0"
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
                <option key={cat} value={cat}>{CATEGORY_EMOJIS[cat]} {cat}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Live Verdict Card */}
        <AnimatePresence>
          {result && vc && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className={`rounded-card border p-4 space-y-3 ${vc.bg}`}
            >
              <div className={`flex items-center justify-between ${vc.color} font-bold text-sm`}>
                <div className="flex items-center gap-2">
                  <vc.icon size={18} />
                  <span>{vc.label}</span>
                </div>
                {result.hoursOfWork && (
                  <span className="text-xs font-mono font-normal text-text-muted bg-surface/70 px-2 py-0.5 rounded-full border border-border-card">
                    ≈ {result.hoursOfWork}h work
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-surface/60 p-2.5 rounded-input border border-border-card">
                  <span className="text-text-muted block text-[11px]">Safe Spend After</span>
                  <span className={`font-mono font-bold text-sm ${result.remainingAfter < 0 ? 'text-danger' : 'text-text-primary'}`}>
                    {sym}{Math.abs(result.remainingAfter).toLocaleString('en-IN')}
                    {result.remainingAfter < 0 && ' deficit'}
                  </span>
                </div>
                <div className="bg-surface/60 p-2.5 rounded-input border border-border-card">
                  <span className="text-text-muted block text-[11px]">Daily Safe Spend</span>
                  <span className={`font-mono font-bold text-sm ${result.safeDailyAfter <= 0 ? 'text-danger' : 'text-success'}`}>
                    {sym}{Math.max(0, result.safeDailyAfter).toLocaleString('en-IN', { maximumFractionDigits: 0 })}/day
                  </span>
                </div>
              </div>

              {result.percentOfSafeToSpend !== undefined && (
                <div className="text-xs text-text-muted flex justify-between items-center">
                  <span>Share of Safe-To-Spend:</span>
                  <span className="font-mono font-semibold text-text-primary">{result.percentOfSafeToSpend.toFixed(1)}%</span>
                </div>
              )}

              {result.exceedsReservedBills && (
                <div className="p-2 bg-danger/10 border border-danger/30 rounded-input text-xs text-danger flex items-center gap-1.5">
                  <AlertTriangle size={14} className="shrink-0" />
                  <span>Warning: This purchase cuts into money reserved for upcoming unpaid bills!</span>
                </div>
              )}

              <div className="bg-surface/80 p-3 rounded-input border border-border-card text-xs">
                <span className="font-semibold text-primary block mb-1">💡 Smart Recommendation:</span>
                <p className="text-text-primary leading-relaxed">{result.suggestion}</p>
              </div>

              {/* Action buttons */}
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleBuy}
                  className="flex-1 btn-primary text-xs py-2.5 flex items-center justify-center gap-1.5"
                >
                  <ShoppingBag size={14} /> Buy it (add expense)
                </button>
                <div className="relative flex-1">
                  <button
                    type="button"
                    onClick={() => setShowWishlistOpts(v => !v)}
                    className="w-full btn-secondary text-xs py-2.5 flex items-center justify-center gap-1.5"
                  >
                    <Bookmark size={14} /> Add to Wishlist
                  </button>
                  {showWishlistOpts && (
                    <div className="absolute bottom-full mb-2 left-0 right-0 glass-card p-3 border border-border-card z-30 space-y-2">
                      <p className="text-xs font-semibold text-text-muted">Cooling period:</p>
                      {COOLDOWN_OPTIONS.map(opt => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => setCooldown(opt.value)}
                          className={`w-full text-left text-xs px-2 py-1.5 rounded-input flex items-center justify-between ${
                            cooldown === opt.value ? 'bg-primary/20 text-primary font-bold' : 'text-text-muted hover:bg-white/5'
                          }`}
                        >
                          <span>{opt.label}</span>
                          <Clock size={12} />
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={handleAddToWishlist}
                        className="btn-primary w-full text-xs py-1.5"
                      >
                        Confirm Wishlist
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
