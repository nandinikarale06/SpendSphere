import { Mic, CheckCircle } from 'lucide-react';

export default function VoiceAddPage() {
  return (
    <div className="max-w-2xl mx-auto py-12 text-center space-y-6">
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-primary/10 border border-primary/30 text-primary">
        ⚡ Coming Soon
      </div>

      <div className="w-16 h-16 rounded-2xl bg-main-gradient flex items-center justify-center text-white mx-auto shadow-glow">
        <Mic size={32} />
      </div>

      <div>
        <h1 className="font-heading text-3xl font-bold text-text-primary">Voice Quick-Add</h1>
        <p className="text-sm text-text-muted mt-2 max-w-lg mx-auto">
          Natural speech-to-transaction parsing: speak your expense aloud while walking or commuting and let AI record it.
        </p>
      </div>

      <div className="glass-card p-6 text-left border border-border-card space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-text-muted">What this feature will do:</h2>
        <ul className="space-y-2 text-xs text-text-primary">
          <li className="flex items-start gap-2">
            <CheckCircle size={15} className="text-secondary shrink-0 mt-0.5" />
            <span>Voice commands in English, Hindi, and Hinglish (e.g. "Paid 250 for auto today morning").</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle size={15} className="text-secondary shrink-0 mt-0.5" />
            <span>Multi-entity extraction extracting amount, category, date, and payment method in one sentence.</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle size={15} className="text-secondary shrink-0 mt-0.5" />
            <span>Hands-free haptic confirmation audio cue upon successful logging.</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
