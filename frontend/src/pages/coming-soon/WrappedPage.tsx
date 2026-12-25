import { Sparkles, CheckCircle } from 'lucide-react';

export default function WrappedPage() {
  return (
    <div className="max-w-2xl mx-auto py-12 text-center space-y-6">
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-primary/10 border border-primary/30 text-primary">
        ⚡ Coming Soon
      </div>

      <div className="w-16 h-16 rounded-2xl bg-main-gradient flex items-center justify-center text-white mx-auto shadow-glow">
        <Sparkles size={32} />
      </div>

      <div>
        <h1 className="font-heading text-3xl font-bold text-text-primary">SpendSphere Wrapped</h1>
        <p className="text-sm text-text-muted mt-2 max-w-lg mx-auto">
          An interactive, shareable year-end financial recap celebrating your savings victories and habit milestones.
        </p>
      </div>

      <div className="glass-card p-6 text-left border border-border-card space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-text-muted">What this feature will do:</h2>
        <ul className="space-y-2 text-xs text-text-primary">
          <li className="flex items-start gap-2">
            <CheckCircle size={15} className="text-secondary shrink-0 mt-0.5" />
            <span>Story-style slide progression summarizing annual spending and total savings accrued.</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle size={15} className="text-secondary shrink-0 mt-0.5" />
            <span>Fun archetypes like "The Swiggy Connoisseur" or "The Frugal Saver" based on real patterns.</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle size={15} className="text-secondary shrink-0 mt-0.5" />
            <span>Exportable high-res graphical summary cards designed for sharing on social platforms.</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
