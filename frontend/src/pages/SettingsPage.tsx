import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Settings as SettingsIcon, DollarSign, Clock, Shield, Palette,
  Bell, Tag, Plus, Check, Save, Moon, Sun
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { CURRENCIES, CURRENCY_SYMBOLS, CATEGORIES } from '@/constants';
import { toast } from '@/components/ui/Toast';
import type { CurrencyCode, CustomCategory } from '@/types';

export default function SettingsPage() {
  const { settings, saveSettings, theme, setTheme, user } = useAppStore();

  // Settings local state
  const [income, setIncome] = useState(settings.monthlyIncome?.toString() || '50000');
  const [hourlyWage, setHourlyWage] = useState(settings.hourlyWage?.toString() || '250');
  const [savingsReserve, setSavingsReserve] = useState(settings.savingsReserve?.toString() || '5000');
  const [currency, setCurrency] = useState<CurrencyCode>(settings.currency || 'INR');
  const [monthStartDate, setMonthStartDate] = useState(settings.monthStartDate?.toString() || '1');
  const [inAppAlerts, setInAppAlerts] = useState(settings.notificationPreferences?.inApp ?? true);
  const [emailAlerts, setEmailAlerts] = useState(settings.notificationPreferences?.email ?? false);

  // Custom Category State
  const [customCats, setCustomCats] = useState<CustomCategory[]>(settings.customCategories || []);
  const [newCatName, setNewCatName] = useState('');
  const [newCatEmoji, setNewCatEmoji] = useState('✨');
  const [newCatColor, setNewCatColor] = useState('#7C5CFF');

  const sym = CURRENCY_SYMBOLS[currency] ?? '₹';

  const handleSaveAll = (e: React.FormEvent) => {
    e.preventDefault();
    const updated = {
      ...settings,
      monthlyIncome: parseFloat(income) || 0,
      hourlyWage: parseFloat(hourlyWage) || 0,
      savingsReserve: parseFloat(savingsReserve) || 0,
      currency,
      monthStartDate: parseInt(monthStartDate, 10) || 1,
      notificationPreferences: {
        inApp: inAppAlerts,
        email: emailAlerts,
      },
      customCategories: customCats,
    };
    saveSettings(updated);
    toast('Settings saved successfully ✓', 'success');
  };

  const handleAddCategory = () => {
    if (!newCatName.trim()) return;
    const cat: CustomCategory = {
      name: newCatName.trim(),
      emoji: newCatEmoji,
      color: newCatColor,
    };
    setCustomCats(prev => [...prev, cat]);
    setNewCatName('');
    toast(`Category "${cat.name}" added`, 'success');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="page-title">Application Settings</h1>
          <p className="text-xs text-text-muted mt-1">
            Configure financial baseline parameters, work rates, currency, and theme.
          </p>
        </div>
        <button
          onClick={handleSaveAll}
          className="btn-primary text-xs py-2 px-5 flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Save size={15} /> Save All Settings
        </button>
      </div>

      <form onSubmit={handleSaveAll} className="space-y-6">
        {/* Section 1: Financial Baseline & Work-Hours Pricing (Build 4) */}
        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center gap-2 text-primary font-semibold text-sm">
            <Clock size={18} /> Financial Baseline & Work-Hours Price Tag
          </div>
          <p className="text-xs text-text-muted">
            Used by the "Can I Afford This?" simulator to compute "≈ X hours of work" tags and by Safe-To-Spend for reserve allocation.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="text-xs font-medium text-text-muted mb-1 block">Monthly Income ({sym})</label>
              <input
                type="number"
                value={income}
                onChange={e => {
                  setIncome(e.target.value);
                  const inc = parseFloat(e.target.value);
                  if (inc > 0 && !hourlyWage) {
                    setHourlyWage(Math.round(inc / 160).toString()); // 160 hrs/mo
                  }
                }}
                className="input-field font-mono text-sm font-bold"
                placeholder="50000"
              />
              <span className="text-[10px] text-text-muted mt-1 block">Baseline for budget recommendations</span>
            </div>

            <div>
              <label className="text-xs font-medium text-text-muted mb-1 block">Hourly Wage / Rate ({sym})</label>
              <input
                type="number"
                value={hourlyWage}
                onChange={e => setHourlyWage(e.target.value)}
                className="input-field font-mono text-sm font-bold"
                placeholder="250"
              />
              <span className="text-[10px] text-text-muted mt-1 block">Translates purchases to work time</span>
            </div>

            <div>
              <label className="text-xs font-medium text-text-muted mb-1 block">Monthly Savings Reserve ({sym})</label>
              <input
                type="number"
                value={savingsReserve}
                onChange={e => setSavingsReserve(e.target.value)}
                className="input-field font-mono text-sm font-bold"
                placeholder="5000"
              />
              <span className="text-[10px] text-text-muted mt-1 block">Deducted directly in Safe-To-Spend</span>
            </div>
          </div>
        </div>

        {/* Section 2: Localization & Display */}
        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center gap-2 text-secondary font-semibold text-sm">
            <Palette size={18} /> Regional & Appearance
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div>
              <label className="text-xs font-medium text-text-muted mb-1 block">Currency</label>
              <select
                value={currency}
                onChange={e => setCurrency(e.target.value as CurrencyCode)}
                className="input-field text-sm bg-surface"
              >
                {CURRENCIES.map(curr => (
                  <option key={curr.code} value={curr.code}>
                    {curr.symbol} {curr.code} – {curr.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-text-muted mb-1 block">Monthly Cycle Start Date</label>
              <input
                type="number"
                min={1}
                max={28}
                value={monthStartDate}
                onChange={e => setMonthStartDate(e.target.value)}
                className="input-field text-sm"
              />
              <span className="text-[10px] text-text-muted mt-1 block">Day of month budget resets (1–28)</span>
            </div>

            <div>
              <label className="text-xs font-medium text-text-muted mb-1 block">Color Theme</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`flex-1 py-2 rounded-input text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all ${
                    theme === 'dark' ? 'bg-primary/20 border-primary text-primary' : 'bg-surface border-border-card text-text-muted'
                  }`}
                >
                  <Moon size={14} /> Midnight Aurora (Dark)
                </button>
                <button
                  type="button"
                  onClick={() => setTheme('light')}
                  className={`flex-1 py-2 rounded-input text-xs font-semibold flex items-center justify-center gap-1.5 border transition-all ${
                    theme === 'light' ? 'bg-primary/20 border-primary text-primary' : 'bg-surface border-border-card text-text-muted'
                  }`}
                >
                  <Sun size={14} /> Light
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Section 3: Notification Delivery Preferences */}
        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center gap-2 text-warning font-semibold text-sm">
            <Bell size={18} /> Alert Notification Channels
          </div>

          <div className="space-y-3 pt-1">
            <div className="p-3 bg-surface rounded-input border border-border-card flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-text-primary block">In-App Notification Bell & Badges</span>
                <span className="text-[11px] text-text-muted">Displays real-time notifications in header dropdown and alerts page.</span>
              </div>
              <input
                type="checkbox"
                checked={inAppAlerts}
                onChange={e => setInAppAlerts(e.target.checked)}
                className="accent-primary w-4 h-4 cursor-pointer"
              />
            </div>

            <div className="p-3 bg-surface rounded-input border border-border-card flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-text-primary block">Email Digest Notifications</span>
                <span className="text-[11px] text-text-muted">Preference saved locally; alerts currently appear in-app when limits reach 100%.</span>
              </div>
              <input
                type="checkbox"
                checked={emailAlerts}
                onChange={e => setEmailAlerts(e.target.checked)}
                className="accent-primary w-4 h-4 cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Section 4: Custom Category Manager */}
        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center gap-2 text-accent font-semibold text-sm">
            <Tag size={18} /> Custom Categories Management
          </div>

          <div className="flex flex-wrap gap-2 pt-1">
            {CATEGORIES.map(c => (
              <span key={c} className="text-xs px-2.5 py-1 rounded-full bg-surface border border-border-card text-text-muted">
                {c} (Default)
              </span>
            ))}
            {customCats.map((cc, i) => (
              <span key={i} className="text-xs px-2.5 py-1 rounded-full border flex items-center gap-1 text-text-primary" style={{ borderColor: cc.color }}>
                <span>{cc.emoji}</span> {cc.name}
              </span>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
            <input
              type="text"
              value={newCatName}
              onChange={e => setNewCatName(e.target.value)}
              placeholder="New category name"
              className="input-field text-xs flex-1"
            />
            <input
              type="text"
              value={newCatEmoji}
              onChange={e => setNewCatEmoji(e.target.value)}
              className="input-field text-xs w-20 text-center"
              title="Emoji"
            />
            <input
              type="color"
              value={newCatColor}
              onChange={e => setNewCatColor(e.target.value)}
              className="w-10 h-9 p-1 bg-surface border border-border-card rounded-input cursor-pointer"
            />
            <button
              type="button"
              onClick={handleAddCategory}
              className="btn-secondary text-xs py-2 px-3 flex items-center gap-1 shrink-0"
            >
              <Plus size={14} /> Add Category
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
