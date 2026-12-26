import { useEffect, useRef } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart2,
  Banknote,
  Building2,
  LayoutDashboard,
  LogOut,
  ScrollText,
  Send,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';
import { useAuthStore } from '../../hooks/useAuth';
import { cn } from '../../lib/cn';
import { IconButton } from '../ui/Button';
import { useFocusTrap } from '../ui/useFocusTrap';

export const navItems = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/rates', icon: TrendingUp, label: 'Kurslar' },
  { to: '/banks', icon: Building2, label: 'Banklar' },
  { to: '/users', icon: Users, label: 'Foydalanuvchilar' },
  { to: '/broadcast', icon: Send, label: 'Xabar yuborish' },
  { to: '/analytics', icon: BarChart2, label: 'Analitika' },
  { to: '/logs', icon: ScrollText, label: 'Loglar' },
];

export function Brand() {
  return (
    <div className="flex items-center gap-3">
      <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-amber-400 text-surface-950 shadow-[0_8px_24px_-10px_rgba(251,191,36,0.7)]">
        <Banknote className="h-5 w-5" aria-hidden="true" />
      </div>
      <div className="min-w-0">
        <p className="truncate font-display text-[15px] font-semibold leading-tight text-slate-50">Currency Tracker</p>
        <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-slate-400">Admin</p>
      </div>
    </div>
  );
}

function SidebarContent({ onNavigate, headerSlot }: { onNavigate?: () => void; headerSlot?: React.ReactNode }) {
  const { admin, logout } = useAuthStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between gap-2 border-b border-surface-800 px-4">
        <Brand />
        {headerSlot}
      </div>

      <nav aria-label="Asosiy menyu" className="scrollbar-thin flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-1">
          {navItems.map(({ to, icon: Icon, label }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-amber-400/10 text-amber-200'
                      : 'text-slate-300 hover:bg-surface-800/70 hover:text-white',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <span
                      aria-hidden="true"
                      className={cn(
                        'absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-amber-400 transition-opacity',
                        isActive ? 'opacity-100' : 'opacity-0',
                      )}
                    />
                    <Icon
                      className={cn('h-[18px] w-[18px] flex-shrink-0', isActive ? 'text-amber-300' : 'text-slate-400 group-hover:text-slate-200')}
                      aria-hidden="true"
                    />
                    <span>{label}</span>
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="border-t border-surface-800 p-3">
        <div className="flex items-center gap-3 rounded-xl bg-surface-900/70 px-2.5 py-2.5">
          <div
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-sky-500/15 text-sm font-semibold text-sky-200 ring-1 ring-inset ring-sky-500/25"
            aria-hidden="true"
          >
            {admin?.name?.[0]?.toUpperCase() || 'A'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-slate-100">{admin?.name}</p>
            <p className="truncate text-xs text-slate-400">{admin?.email}</p>
          </div>
          <IconButton icon={LogOut} label="Chiqish" size="sm" variant="danger" onClick={handleLogout} />
        </div>
      </div>
    </div>
  );
}

/** Desktop sidebar (lg and up). */
export default function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-screen w-64 flex-shrink-0 border-r border-surface-800 bg-surface-950/90 backdrop-blur lg:block">
      <SidebarContent />
    </aside>
  );
}

/** Off-canvas drawer for small screens. */
export function MobileSidebar({ open, onClose }: { open: boolean; onClose: () => void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  useFocusTrap(panelRef, open, onClose);

  // Close when the route changes (e.g. browser back).
  useEffect(() => {
    if (open) onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 animate-fade-in bg-surface-950/80 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        id="mobile-sidebar"
        role="dialog"
        aria-modal="true"
        aria-label="Asosiy menyu"
        tabIndex={-1}
        className="relative h-full w-72 max-w-[85vw] animate-slide-in-left border-r border-surface-800 bg-surface-950 shadow-pop focus:outline-none"
      >
        <SidebarContent
          onNavigate={onClose}
          headerSlot={<IconButton icon={X} label="Menyuni yopish" size="sm" onClick={onClose} />}
        />
      </div>
    </div>
  );
}
