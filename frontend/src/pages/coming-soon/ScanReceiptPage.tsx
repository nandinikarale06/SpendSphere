import { Camera, CheckCircle } from 'lucide-react';

export default function ScanReceiptPage() {
  return (
    <div className="max-w-2xl mx-auto py-12 text-center space-y-6">
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-primary/10 border border-primary/30 text-primary">
        ⚡ Coming Soon
      </div>

      <div className="w-16 h-16 rounded-2xl bg-main-gradient flex items-center justify-center text-white mx-auto shadow-glow">
        <Camera size={32} />
      </div>

      <div>
        <h1 className="font-heading text-3xl font-bold text-text-primary">Snap-to-Expense (OCR Receipt Scanner)</h1>
        <p className="text-sm text-text-muted mt-2 max-w-lg mx-auto">
          Photograph physical paper receipts from supermarkets, restaurants, and stores to automatically extract transaction details.
        </p>
      </div>

      <div className="glass-card p-6 text-left border border-border-card space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-wider text-text-muted">What this feature will do:</h2>
        <ul className="space-y-2 text-xs text-text-primary">
          <li className="flex items-start gap-2">
            <CheckCircle size={15} className="text-secondary shrink-0 mt-0.5" />
            <span>On-device OCR parsing of printed bills and merchant receipts.</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle size={15} className="text-secondary shrink-0 mt-0.5" />
            <span>Automatic detection of total amount, merchant name, date, and tax line items.</span>
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle size={15} className="text-secondary shrink-0 mt-0.5" />
            <span>Direct auto-filling of the expense entry drawer with zero manual typing required.</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
