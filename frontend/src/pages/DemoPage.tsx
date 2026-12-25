import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ExternalLink, Star } from 'lucide-react';
import SpendSphereLogo from '@/components/ui/SpendSphereLogo';
import { dataService } from '@/services/dataService';
import { useAppStore } from '@/store/useAppStore';

const steps = [
  { title: '🔮 Budget Orb', path: '/dashboard', desc: 'The living Budget Orb shows your monthly health at a glance. Colors shift from mint → amber → coral as you approach your limit. Hover over the orbiting "moons" to see category spend.' },
  { title: '🤔 Can I Afford This?', path: '/dashboard', desc: 'Type any item in the simulator and instantly see the impact on your orb. The orb animates live, and you get a Smart Suggestion without saving anything.' },
  { title: '💸 Add an Expense', path: '/expenses', desc: 'Use the large keypad input, category chips, and natural language entry ("Pizza 450 yesterday"). Receipts, recurring expenses, and tags are all supported.' },
  { title: '📊 Category Reports', path: '/reports', desc: 'Donut charts, bar charts, spending heatmaps, and month-over-month comparisons. Export to PDF or CSV. Auto-generated insights like "Food up 18% vs last month."' },
  { title: '🎯 Budget Management', path: '/budget', desc: 'Set per-category limits with sliders. Use templates (Student, Family, Minimal) or the 50/30/20 recommender. Rollover unused budget to next month.' },
  { title: '📅 Bills & Safe-To-Spend', path: '/bills', desc: 'Add bills with due dates and reminders. Safe-to-spend = budget - spent - unpaid bills - savings reserve. The orb and simulator always reflect this.' },
  { title: '📈 Future Forecast', path: '/forecast', desc: 'See Conservative, Expected, and High spend scenarios for the rest of the month. The forecast shows when you might exceed budget and confidence level.' },
  { title: '🏥 Health Score', path: '/health', desc: 'Score 0-100 from 4 factors: Budget adherence, Savings progress, Spending consistency, Emergency reserve. Each factor shows real numbers and point earned.' },
  { title: '🔔 Smart Alerts', path: '/alerts', desc: 'Automatic alerts at 50%, 80%, 100% of any budget. Unusual expense detection (>2.5× average). Bill reminders. Customize thresholds in Settings.' },
  { title: '🌟 Savings Goals', path: '/goals', desc: 'Create savings goals with progress rings. Confetti triggers when you complete a goal!' },
];

export default function DemoPage() {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  const { setUser, loadUserData } = useAppStore();

  const handleOpenInApp = async () => {
    try {
      const user = await dataService.signIn('demo@spendsphere.app', '');
      setUser(user);
      loadUserData(user.id);
      navigate(steps[step].path);
    } catch {}
  };

  const current = steps[step];

  return (
    <div className="min-h-screen bg-bg flex flex-col items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8 flex flex-col items-center">
          <div className="mb-4 cursor-pointer" onClick={() => navigate('/')}>
            <SpendSphereLogo size={36} showText />
          </div>
          <span className="inline-flex items-center gap-2 text-xs font-mono text-primary border border-primary/30 bg-primary/10 px-3 py-1 rounded-full mb-3">
            <Star size={12} /> Presentation Mode
          </span>
          <h1 className="font-heading text-3xl font-bold text-text-primary">SpendSphere Feature Tour</h1>
          <p className="text-text-muted mt-2 text-sm">Step {step + 1} of {steps.length}</p>
        </div>

        {/* Progress bar */}
        <div className="flex gap-1 mb-8">
          {steps.map((_, i) => (
            <button key={i} onClick={() => setStep(i)} className={`h-1 flex-1 rounded-full transition-colors ${i <= step ? 'bg-primary' : 'bg-border-card'}`} />
          ))}
        </div>

        {/* Card */}
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.25 }}
            className="glass-card p-8 text-center min-h-[200px] flex flex-col items-center justify-center gap-4">
            <div className="text-5xl">{current.title.split(' ')[0]}</div>
            <h2 className="font-heading text-2xl font-bold text-text-primary">{current.title.slice(current.title.indexOf(' ') + 1)}</h2>
            <p className="text-text-muted text-base max-w-lg">{current.desc}</p>
            <button onClick={handleOpenInApp} className="btn-primary flex items-center gap-2 mt-2">
              Open in App <ExternalLink size={16} />
            </button>
          </motion.div>
        </AnimatePresence>

        {/* Controls */}
        <div className="flex items-center justify-between mt-6">
          <button onClick={() => setStep(s => Math.max(0, s - 1))} disabled={step === 0}
            className="btn-ghost flex items-center gap-2 disabled:opacity-40">
            <ChevronLeft size={18} /> Previous
          </button>
          <button onClick={() => navigate('/')} className="text-xs text-text-muted hover:text-text-primary">
            Exit Tour
          </button>
          <button onClick={() => setStep(s => Math.min(steps.length - 1, s + 1))} disabled={step === steps.length - 1}
            className="btn-ghost flex items-center gap-2 disabled:opacity-40">
            Next <ChevronRight size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}
