import { CreditCard, CheckCircle } from 'lucide-react';

export default function SubscriptionsPage() {
  return (
    <div className="max-w-2xl mx-auto py-12 text-center space-y-6">
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-primary/10 border border-primary/30 text-primary">
        ⚡ Coming Soon
      </div>

      <div className="w-16 h-16 rounded-2xl bg-main-gradient flex items-center justify-center text-white mx-auto shadow-glow">
        <CreditCard size={32} />
      </div>

      <div>
        <h1 className="font-heading text-3xl font-bold text-text-primary">Subscriptions Hub</h1>
        <p className="text-sm text-text-muted mt-2 max-w-lg mx-auto">
          Centralized visibility and management of recurring digital memberships, SaaS products, and media streaming plans.
        </p>
      </div>

      <div className="glass-card p-6 text-left border border-border-card space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-text-muted">What this feature will do:</h2>
        <ul className="space-y-2 text-xs text-text-primary">
          <li className="flex items-start gap-2">
            <CheckCircle size={15} className="text-secondary shrink-0 mt-0.5" />
            <span>Automatic detection of recurring billing cycles from periodic debit records.</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle size={15} className="text-secondary shrink-0 mt-0.5" />
            <span>Renewal alert triggers 48 hours prior to card debits to avoid accidental renewals.</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle size={15} className="text-secondary shrink-0 mt-0.5" />
            <span>Annualized subscription cost rollups and unused membership cancellation prompts.</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
