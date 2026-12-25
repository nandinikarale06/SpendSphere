import { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Star, Plus, CheckCircle2, Trophy, Trash2, Calendar, Target, X } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { CURRENCY_SYMBOLS } from '@/constants';
import { toast } from '@/components/ui/Toast';
import type { SavingsGoal } from '@/types';

export default function GoalsPage() {
  const { goals, settings, user, addGoal, updateGoal, deleteGoal } = useAppStore();
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [currentAmount, setCurrentAmount] = useState('');
  const [emoji, setEmoji] = useState('🎯');
  const [color, setColor] = useState('#7C5CFF');

  const sym = CURRENCY_SYMBOLS[settings.currency] ?? '₹';

  const triggerConfetti = () => {
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!name.trim() || !targetAmount) {
      toast('Please enter goal name and target amount', 'warning');
      return;
    }

    const target = parseFloat(targetAmount);
    const initial = parseFloat(currentAmount) || 0;

    const newGoal: SavingsGoal = {
      id: `goal_${Date.now()}`,
      userId: user.id,
      name: name.trim(),
      targetAmount: target,
      currentAmount: initial,
      emoji,
      color,
      createdAt: new Date().toISOString(),
      completedAt: initial >= target ? new Date().toISOString() : undefined,
    };

    addGoal(newGoal);
    if (initial >= target) triggerConfetti();
    toast('Goal created ✓', 'success');
    setName('');
    setTargetAmount('');
    setCurrentAmount('');
    setShowModal(false);
  };

  const handleAddFunds = (goal: SavingsGoal, amountToAdd: number) => {
    const updatedAmount = goal.currentAmount + amountToAdd;
    const isNowComplete = updatedAmount >= goal.targetAmount && !goal.completedAt;

    const updated: SavingsGoal = {
      ...goal,
      currentAmount: updatedAmount,
      completedAt: isNowComplete ? new Date().toISOString() : goal.completedAt,
    };

    updateGoal(updated);
    if (isNowComplete) {
      triggerConfetti();
      toast(`Congratulations! You reached your goal for "${goal.name}"! 🎉`, 'success');
    } else {
      toast(`Added ${sym}${amountToAdd} towards "${goal.name}"`, 'info');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Savings Goals</h1>
          <p className="text-xs text-text-muted mt-1">
            Build your emergency fund, dream vacation, or next purchase with visual targets.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="btn-primary text-xs py-2 px-4 flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Plus size={15} /> Create Goal
        </button>
      </div>

      {/* Goals Grid */}
      {goals.length === 0 ? (
        <div className="glass-card p-12 text-center space-y-3">
          <Target size={36} className="mx-auto text-text-muted opacity-40" />
          <p className="text-sm text-text-muted">No savings goals created yet.</p>
          <button onClick={() => setShowModal(true)} className="btn-primary text-xs py-2 px-4">
            Set your first goal
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {goals.map(goal => {
            const pct = Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100));
            const isCompleted = goal.currentAmount >= goal.targetAmount;

            return (
              <motion.div
                key={goal.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className={`glass-card p-5 border flex flex-col justify-between space-y-4 transition-all ${
                  isCompleted ? 'border-success/40 bg-success/5 shadow-glow-success' : 'border-border-card'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-2xl">{goal.emoji}</span>
                    <div className="flex items-center gap-1">
                      {isCompleted ? (
                        <span className="text-[10px] font-bold text-success bg-success/15 px-2 py-0.5 rounded-full flex items-center gap-1">
                          <CheckCircle2 size={12} /> Achieved!
                        </span>
                      ) : (
                        <span className="font-mono text-xs font-bold text-primary">{pct}%</span>
                      )}
                      <button
                        onClick={() => deleteGoal(goal.id)}
                        className="p-1 text-text-muted hover:text-danger rounded hover:bg-white/5 ml-1"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  <h3 className="font-heading font-bold text-base text-text-primary">{goal.name}</h3>

                  <div className="flex items-baseline justify-between mt-2 font-mono">
                    <span className="text-lg font-bold text-text-primary">
                      {sym}{goal.currentAmount.toLocaleString('en-IN')}
                    </span>
                    <span className="text-xs text-text-muted">
                      of {sym}{goal.targetAmount.toLocaleString('en-IN')}
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-surface h-2 rounded-full overflow-hidden mt-2 border border-border-card">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: goal.color }}
                    />
                  </div>
                </div>

                {/* Quick Add Funds Buttons */}
                {!isCompleted && (
                  <div className="flex gap-2 pt-2 border-t border-border-card/40">
                    <button
                      onClick={() => handleAddFunds(goal, 500)}
                      className="btn-secondary text-[11px] py-1 px-2 flex-1"
                    >
                      +{sym}500
                    </button>
                    <button
                      onClick={() => handleAddFunds(goal, 1000)}
                      className="btn-secondary text-[11px] py-1 px-2 flex-1"
                    >
                      +{sym}1,000
                    </button>
                    <button
                      onClick={() => handleAddFunds(goal, 5000)}
                      className="btn-secondary text-[11px] py-1 px-2 flex-1"
                    >
                      +{sym}5,000
                    </button>
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="glass-card p-6 w-full max-w-md border border-border-card space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-heading font-bold text-base text-text-primary">Create Savings Goal</h3>
              <button onClick={() => setShowModal(false)} className="text-text-muted hover:text-text-primary p-1">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-xs font-medium text-text-muted mb-1 block">Goal Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder='e.g., "New iPhone", "Emergency Fund"'
                  className="input-field text-sm"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-text-muted mb-1 block">Target Amount ({sym})</label>
                  <input
                    type="number"
                    value={targetAmount}
                    onChange={e => setTargetAmount(e.target.value)}
                    className="input-field font-mono text-sm font-bold"
                    placeholder="50000"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-text-muted mb-1 block">Current Saved ({sym})</label>
                  <input
                    type="number"
                    value={currentAmount}
                    onChange={e => setCurrentAmount(e.target.value)}
                    className="input-field font-mono text-sm"
                    placeholder="0"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium text-text-muted mb-1 block">Emoji Icon</label>
                  <select
                    value={emoji}
                    onChange={e => setEmoji(e.target.value)}
                    className="input-field text-sm bg-surface"
                  >
                    <option value="💻">💻 Tech / Laptop</option>
                    <option value="🏖️">🏖️ Vacation / Travel</option>
                    <option value="🛡️">🛡️ Emergency Fund</option>
                    <option value="🚗">🚗 Vehicle</option>
                    <option value="🏠">🏠 House / Rent</option>
                    <option value="🎓">🎓 Education</option>
                    <option value="💎">💎 Luxury</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-text-muted mb-1 block">Color Accent</label>
                  <select
                    value={color}
                    onChange={e => setColor(e.target.value)}
                    className="input-field text-sm bg-surface"
                  >
                    <option value="#7C5CFF">Purple (Primary)</option>
                    <option value="#22D3EE">Cyan (Secondary)</option>
                    <option value="#34D399">Mint (Success)</option>
                    <option value="#F472B6">Pink (Accent)</option>
                    <option value="#FBBF24">Amber (Warning)</option>
                  </select>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowModal(false)} className="btn-secondary text-xs flex-1 py-2.5">
                  Cancel
                </button>
                <button type="submit" className="btn-primary text-xs flex-1 py-2.5">
                  Create Target
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
