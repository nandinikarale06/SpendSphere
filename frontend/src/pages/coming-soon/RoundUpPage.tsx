import { PiggyBank, CheckCircle } from 'lucide-react';

export default function RoundUpPage() {
  return (
    <div className="max-w-2xl mx-auto py-12 text-center space-y-6">
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-primary/10 border border-primary/30 text-primary">
        ⚡ Coming Soon
      </div>

      <div className="w-16 h-16 rounded-2xl bg-main-gradient flex items-center justify-center text-white mx-auto shadow-glow">
        <PiggyBank size={32} />
      </div>

      <div>
        <h1 className="font-heading text-3xl font-bold text-text-primary">Round-Up Piggy</h1>
        <p className="text-sm text-text-muted mt-2 max-w-lg mx-auto">
          Micro-savings automation that rounds up every expense to the nearest ₹10 or ₹50 and stashes the spare change into your goals.
        </p>
      </div>

      <div className="glass-card p-6 text-left border border-border-card space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-text-muted">What this feature will do:</h2>
        <ul className="space-y-2 text-xs text-text-primary">
          <li className="flex items-start gap-2">
            <CheckCircle size={15} className="text-secondary shrink-0 mt-0.5" />
            <span>Automatic round-up calculation (e.g. ₹185 bill rounds to ₹200, saving ₹15 seamlessly).</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle size={15} className="text-secondary shrink-0 mt-0.5" />
            <span>Direct allocation of spare change towards selected savings targets like Emergency Fund.</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle size={15} className="text-secondary shrink-0 mt-0.5" />
            <span>Customizable round-up multiplier (1×, 2×, or 5× turbo savings) for accelerated wealth growth.</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
