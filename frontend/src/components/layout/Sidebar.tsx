import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, Receipt, BarChart3, Target, Bell, Star,
  User, Settings, LogOut, Heart, TrendingUp, FileText,
  Bookmark, Camera, CreditCard, Sparkles, PiggyBank, Mic, Users, X, Sun, Moon,
  ChevronRight
} from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';
import { dataService } from '@/services/dataService';
import SpendSphereLogo from '@/components/ui/SpendSphereLogo';

interface SidebarProps { onClose?: () => void; }

const mainNav = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/expenses', label: 'Expenses', icon: Receipt },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/budget', label: 'Budget', icon: Target },
  { to: '/bills', label: 'Bills', icon: FileText },
  { to: '/forecast', label: 'Forecast', icon: TrendingUp },
];

const insightNav = [
  { to: '/health', label: 'Health Score', icon: Heart },
  { to: '/alerts', label: 'Alerts', icon: Bell },
  { to: '/goals', label: 'Goals', icon: Star },
  { to: '/wishlist', label: 'Wishlist', icon: Bookmark },
];

const accountNav = [
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const comingSoonNav = [
  { to: '/scan-receipt', label: 'Scan Receipt', icon: Camera },
  { to: '/subscriptions', label: 'Subscriptions', icon: CreditCard },
  { to: '/wrapped', label: 'Wrapped', icon: Sparkles },
  { to: '/round-up', label: 'Round-Up Piggy', icon: PiggyBank },
  { to: '/voice-add', label: 'Voice Quick-Add', icon: Mic },
  { to: '/split-bills', label: 'Split Bills', icon: Users },
];

export default function Sidebar({ onClose }: SidebarProps) {
  const { user, alerts, theme, setTheme } = useAppStore();
  const navigate = useNavigate();
  const unreadAlerts = alerts.filter(a => !a.dismissed).length;

  const handleLogout = () => {
    dataService.signOut();
    useAppStore.setState({ user: null, expenses: [], budgets: {}, bills: [], alerts: [], goals: [], wishlist: [], healthScores: [] });
    navigate('/login');
  };

  const navItemClass = ({ isActive }: { isActive: boolean }) =>
    `group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 ${
      isActive
        ? 'bg-gradient-to-r from-primary/30 via-primary/20 to-secondary/15 text-white border border-primary/50 shadow-[0_0_24px_rgba(124,92,255,0.32)]'
        : 'text-text-muted hover:text-text-primary hover:bg-white/[0.05]'
    }`;

  return (
    <aside className="h-full bg-[#0B1330] border-r border-[rgba(56,189,248,0.18)] flex flex-col overflow-y-auto select-none shadow-[4px_0_30px_rgba(7,11,24,0.7)]">
      {/* Brand Header */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-[rgba(56,189,248,0.12)]">
        <SpendSphereLogo size={36} showText subtitle="Fintech Intelligence" />
        {onClose && (
          <button onClick={onClose} className="text-text-muted hover:text-text-primary p-1.5 rounded-lg hover:bg-white/5">
            <X size={16} />
          </button>
        )}
      </div>

      {/* Navigation Sections */}
      <nav className="flex-1 px-3 py-4 space-y-5">
        {/* Main Section */}
        <div>
          <p className="text-[10px] font-semibold text-text-muted/70 uppercase tracking-widest px-3 mb-2 font-mono">
            Main Platform
          </p>
          <div className="space-y-1">
            {mainNav.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={navItemClass} onClick={onClose}>
                {({ isActive }) => (
                  <>
                    <Icon size={16} className={isActive ? 'text-secondary' : 'text-text-muted group-hover:text-text-primary transition-colors'} />
                    <span className="flex-1">{label}</span>
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-secondary shadow-[0_0_8px_#22D3EE]" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </div>

        {/* Insights Section */}
        <div>
          <p className="text-[10px] font-semibold text-text-muted/70 uppercase tracking-widest px-3 mb-2 font-mono">
            Financial Insights
          </p>
          <div className="space-y-1">
            {insightNav.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={navItemClass} onClick={onClose}>
                {({ isActive }) => (
                  <>
                    <Icon size={16} className={isActive ? 'text-accent' : 'text-text-muted group-hover:text-text-primary transition-colors'} />
                    <span className="flex-1">{label}</span>
                    {to === '/alerts' && unreadAlerts > 0 && (
                      <span className="bg-danger text-white text-[10px] font-bold px-1.5 py-0.2 rounded-full font-mono shadow-[0_0_10px_rgba(251,113,133,0.4)]">
                        {unreadAlerts > 9 ? '9+' : unreadAlerts}
                      </span>
                    )}
                    {isActive && to !== '/alerts' && (
                      <span className="w-1.5 h-1.5 rounded-full bg-accent shadow-[0_0_8px_#F472B6]" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </div>

        {/* Account Section */}
        <div>
          <p className="text-[10px] font-semibold text-text-muted/70 uppercase tracking-widest px-3 mb-2 font-mono">
            Account & Security
          </p>
          <div className="space-y-1">
            {accountNav.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={navItemClass} onClick={onClose}>
                {({ isActive }) => (
                  <>
                    <Icon size={16} className={isActive ? 'text-primary' : 'text-text-muted group-hover:text-text-primary transition-colors'} />
                    <span className="flex-1">{label}</span>
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-primary shadow-[0_0_8px_#7C5CFF]" />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </div>
        </div>

        {/* Coming Soon Section */}
        <div>
          <p className="text-[10px] font-semibold text-text-muted/70 uppercase tracking-widest px-3 mb-2 font-mono">
            Upcoming Features
          </p>
          <div className="space-y-1">
            {comingSoonNav.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-xl text-[11px] font-medium transition-all duration-150 ${
                    isActive
                      ? 'bg-primary/10 text-primary border border-primary/20'
                      : 'text-text-muted/70 hover:text-text-muted hover:bg-white/[0.03]'
                  }`
                }
                onClick={onClose}
              >
                <Icon size={14} className="shrink-0" />
                <span className="truncate flex-1">{label}</span>
                <span className="text-[9px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-white/[0.04] text-text-muted border border-white/[0.06]">
                  Soon
                </span>
              </NavLink>
            ))}
          </div>
        </div>
      </nav>

      {/* Footer Controls: Theme Toggle & User Logout */}
      <div className="px-3 py-4 border-t border-[rgba(148,163,184,0.1)] space-y-3 bg-[#0B0F1A]/40">
        {/* Theme Toggle Pill */}
        <button
          onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
          className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium text-text-muted hover:text-text-primary bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.05] transition-all"
        >
          <div className="flex items-center gap-2.5">
            {theme === 'dark' ? (
              <Sun size={15} className="text-warning" />
            ) : (
              <Moon size={15} className="text-primary" />
            )}
            <span>{theme === 'dark' ? 'Light Mode' : 'Midnight Aurora'}</span>
          </div>
          <span className="text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded-full bg-white/5">
            {theme === 'dark' ? 'Dark' : 'Light'}
          </span>
        </button>

        {/* User Card */}
        <div className="flex items-center gap-3 px-3 py-2 rounded-xl bg-white/[0.02] border border-white/[0.04]">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white text-xs font-bold font-mono shadow-[0_0_12px_rgba(124,92,255,0.3)]">
            {user?.name?.[0]?.toUpperCase() ?? 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-text-primary truncate">{user?.name ?? 'Demo User'}</p>
            <p className="text-[10px] text-text-muted truncate font-mono">{user?.email ?? 'demo@spendsphere.app'}</p>
          </div>
          <button
            onClick={handleLogout}
            title="Log Out"
            className="p-1.5 text-text-muted hover:text-danger rounded-lg hover:bg-white/5 transition-colors"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}
