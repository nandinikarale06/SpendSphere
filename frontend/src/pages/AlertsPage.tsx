import { useState } from 'react';
import { motion } from 'framer-motion';
import { format, parseISO } from 'date-fns';
import {
  Bell, AlertTriangle, CheckCircle2, ShieldAlert, Check,
  X, Filter, Settings as SettingsIcon, Trash2, Mail
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { toast } from '@/components/ui/Toast';

export default function AlertsPage() {
  const { alerts, dismissAlert, settings, saveSettings } = useAppStore();
  const [filterSeverity, setFilterSeverity] = useState<'all' | 'danger' | 'warning' | 'info'>('all');

  const filteredAlerts = alerts.filter(a => {
    if (filterSeverity === 'all') return true;
    return a.severity === filterSeverity;
  });

  const unreadCount = alerts.filter(a => !a.dismissed).length;

  const handleDismissAll = () => {
    alerts.forEach(a => {
      if (!a.dismissed) dismissAlert(a.id);
    });
    toast('All alerts dismissed', 'info');
  };

  const toggleEmailAlerts = () => {
    const updated = {
      ...settings,
      notificationPreferences: {
        ...settings.notificationPreferences,
        email: !settings.notificationPreferences.email,
      },
    };
    saveSettings(updated);
    toast(`Email digest preference ${updated.notificationPreferences.email ? 'enabled (in-app simulation)' : 'disabled'}`, 'info');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Spending Alerts & Notification Center</h1>
          <p className="text-xs text-text-muted mt-1">
            Real-time threshold breaches, unusual expense flags, and scheduled bill alerts.
          </p>
        </div>
        {unreadCount > 0 && (
          <button
            onClick={handleDismissAll}
            className="btn-secondary text-xs py-2 px-3 flex items-center gap-1.5 self-start sm:self-auto"
          >
            <Check size={14} /> Dismiss All
          </button>
        )}
      </div>

      {/* Preferences Banner */}
      <div className="glass-card p-4 border border-border-card flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-full bg-primary/10 text-primary">
            <Mail size={16} />
          </div>
          <div>
            <span className="text-xs font-semibold text-text-primary block">Email Digest Preference (Optional)</span>
            <span className="text-[11px] text-text-muted">
              Saves your email alert preference. Alerts are delivered in-app in local browser mode.
            </span>
          </div>
        </div>
        <button
          onClick={toggleEmailAlerts}
          className={`text-xs px-3 py-1.5 rounded-input border transition-all font-semibold ${
            settings.notificationPreferences.email
              ? 'bg-success/15 border-success text-success'
              : 'bg-surface border-border-card text-text-muted hover:text-text-primary'
          }`}
        >
          {settings.notificationPreferences.email ? 'Email Alerts Active' : 'Enable Email Alerts'}
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-border-card pb-3">
        {(['all', 'danger', 'warning', 'info'] as const).map(sev => (
          <button
            key={sev}
            onClick={() => setFilterSeverity(sev)}
            className={`text-xs px-3 py-1.5 rounded-full capitalize transition-all ${
              filterSeverity === sev
                ? 'bg-primary text-white font-bold'
                : 'text-text-muted hover:text-text-primary hover:bg-white/5'
            }`}
          >
            {sev} {sev === 'all' ? `(${alerts.length})` : ''}
          </button>
        ))}
      </div>

      {/* Alerts List */}
      {filteredAlerts.length === 0 ? (
        <div className="glass-card p-12 text-center space-y-3">
          <CheckCircle2 size={36} className="mx-auto text-success opacity-50" />
          <p className="text-sm text-text-muted">No spending alerts for this filter. You're in good shape!</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredAlerts.map(alert => {
            const isDanger = alert.severity === 'danger';
            const isWarning = alert.severity === 'warning';

            return (
              <motion.div
                key={alert.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`glass-card p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all ${
                  alert.dismissed
                    ? 'opacity-50 border-border-card/40'
                    : isDanger
                    ? 'border-danger/40 bg-danger/5 shadow-glow-danger'
                    : isWarning
                    ? 'border-warning/40 bg-warning/5 shadow-glow-warning'
                    : 'border-secondary/30 bg-secondary/5'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`p-2 rounded-full mt-0.5 shrink-0 ${
                      isDanger ? 'bg-danger/20 text-danger' : isWarning ? 'bg-warning/20 text-warning' : 'bg-secondary/20 text-secondary'
                    }`}
                  >
                    <AlertTriangle size={16} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-bold uppercase tracking-wider ${
                        isDanger ? 'text-danger' : isWarning ? 'text-warning' : 'text-secondary'
                      }`}>
                        {alert.type.replace('_', ' ')}
                      </span>
                      {alert.dismissed && (
                        <span className="text-[10px] text-text-muted font-mono">(Dismissed)</span>
                      )}
                    </div>
                    <p className="text-sm text-text-primary mt-1 leading-snug">{alert.message}</p>
                    <p className="text-[11px] text-text-muted mt-1">
                      {format(parseISO(alert.createdAt), 'PPpp')}
                    </p>
                  </div>
                </div>

                {!alert.dismissed && (
                  <button
                    onClick={() => dismissAlert(alert.id)}
                    className="self-end sm:self-auto p-1.5 text-text-muted hover:text-text-primary rounded-input hover:bg-white/5 flex items-center gap-1 text-xs"
                    title="Dismiss alert"
                  >
                    <Check size={14} /> Dismiss
                  </button>
                )}
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
