import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Receipt, BarChart3, Target, Bell } from 'lucide-react';
import { useAppStore } from '@/store/useAppStore';

const items = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/expenses', label: 'Expenses', icon: Receipt },
  { to: '/reports', label: 'Reports', icon: BarChart3 },
  { to: '/budget', label: 'Budget', icon: Target },
  { to: '/alerts', label: 'Alerts', icon: Bell },
];

export default function BottomNav() {
  const { alerts } = useAppStore();
  const unread = alerts.filter(a => !a.dismissed).length;

  return (
    <nav className="bg-[#10172A]/95 backdrop-blur-xl border-t border-[rgba(148,163,184,0.14)] flex items-center justify-around px-2 py-2 safe-area-inset-bottom">
      {items.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-all duration-200 ${
              isActive
                ? 'text-primary font-semibold shadow-[0_0_15px_rgba(124,92,255,0.25)]'
                : 'text-text-muted hover:text-text-primary'
            }`
          }
        >
          <div className="relative">
            <Icon size={18} />
            {to === '/alerts' && unread > 0 && (
              <span className="absolute -top-1 -right-1 bg-danger text-white text-[8px] font-bold rounded-full w-3.5 h-3.5 flex items-center justify-center font-mono">
                {unread > 9 ? '9+' : unread}
              </span>
            )}
          </div>
          <span className="text-[10px] tracking-tight">{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
