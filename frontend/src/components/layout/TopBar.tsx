import { Menu, Bell, Sparkles, Shield, Cpu, ExternalLink } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAppStore } from '@/store/useAppStore';

interface TopBarProps { onMenuClick: () => void; }

export default function TopBar({ onMenuClick }: TopBarProps) {
  const { alerts, user } = useAppStore();
  const unread = alerts.filter(a => !a.dismissed).length;
  const navigate = useNavigate();
  const location = useLocation();

  const isAwsMode = import.meta.env.VITE_MODE === 'aws';

  return (
    <header className="sticky top-0 z-20 h-16 border-b border-[rgba(56,189,248,0.18)] bg-[#070B18]/85 backdrop-blur-xl flex items-center justify-between px-4 md:px-8 transition-colors shadow-[0_4px_30px_rgba(7,11,24,0.6)]">
      {/* Mobile Menu Button */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="md:hidden text-text-muted hover:text-text-primary p-2 rounded-xl bg-white/[0.04] border border-white/[0.08] transition-colors"
          aria-label="Toggle Navigation"
        >
          <Menu size={18} />
        </button>

        {/* Engine Mode Pill */}
        <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-[rgba(56,189,248,0.2)] text-xs text-text-muted shadow-[0_0_15px_rgba(0,0,0,0.4)]">
          <span className={`w-2 h-2 rounded-full ${isAwsMode ? 'bg-secondary animate-pulse' : 'bg-primary'}`} />
          <span className="font-mono text-[11px] font-medium">
            {isAwsMode ? 'Cloud API Mode' : 'Local Engine (Browser Storage)'}
          </span>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-3">
        {/* Presentation Tour Shortcut */}
        <button
          onClick={() => navigate('/demo')}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold text-secondary bg-secondary/10 border border-secondary/25 hover:bg-secondary/20 hover:border-secondary/40 transition-all shadow-[0_0_15px_rgba(34,211,238,0.15)]"
        >
          <Sparkles size={13} />
          <span className="hidden sm:inline">Feature Tour</span>
        </button>

        {/* Notifications Bell */}
        <button
          onClick={() => navigate('/alerts')}
          className="relative p-2 rounded-xl text-text-muted hover:text-text-primary bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] transition-colors"
          title="Alerts & Notifications"
        >
          <Bell size={18} />
          {unread > 0 && (
            <span className="absolute -top-1 -right-1 bg-danger text-white text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center font-mono shadow-[0_0_10px_rgba(251,113,133,0.5)] animate-pulse">
              {unread > 9 ? '9+' : unread}
            </span>
          )}
        </button>

        {/* User Avatar */}
        <button
          onClick={() => navigate('/profile')}
          className="flex items-center gap-2.5 p-1 pr-3 rounded-full bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] transition-all"
        >
          <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-primary to-secondary flex items-center justify-center text-white text-xs font-bold font-mono">
            {user?.name?.[0]?.toUpperCase() ?? 'U'}
          </div>
          <span className="text-xs font-medium text-text-primary hidden md:inline truncate max-w-[100px]">
            {user?.name?.split(' ')[0] ?? 'User'}
          </span>
        </button>
      </div>
    </header>
  );
}
