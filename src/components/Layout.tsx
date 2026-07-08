import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutGrid, Package, Wrench, DollarSign, ShieldAlert, Sparkles, Sun, Moon,
  ShoppingBag, Users, Hammer, TrendingUp
} from 'lucide-react';
import { Branch } from '../services/InventorySync';

interface LayoutProps {
  children: React.ReactNode;
  branches: Branch[];
  activeRole: string;
  onRoleChange: (role: string) => void;
  isDark: boolean;
  onThemeToggle: () => void;
}

export const Layout: React.FC<LayoutProps> = ({
  children,
  branches,
  activeRole,
  onRoleChange,
  isDark,
  onThemeToggle
}) => {
  return (
    <div className="flex min-h-screen bg-[#faf8f3] dark:bg-slate-950 text-stone-900 dark:text-slate-100">

      {/* ─── Sidebar ─── */}
      <aside className="w-[260px] border-r border-stone-200 dark:border-slate-800/80 bg-white dark:bg-slate-950 flex flex-col shrink-0 shadow-sm dark:shadow-none">

        {/* Logo & Brand */}
        <div className="p-6 border-b border-stone-200 dark:border-slate-800/80 flex items-center gap-3">
          <div className="w-9 h-9 bg-brand-500 rounded-xl flex items-center justify-center text-white shadow-md shadow-brand-500/30">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h1 className="font-extrabold text-sm tracking-tight text-stone-900 dark:text-slate-100 font-sans leading-none">
              GYAN GANGA
            </h1>
            <span className="text-[10px] text-brand-600 dark:text-brand-400 font-semibold tracking-wider uppercase font-mono mt-1 block">
              Om Murti Mala
            </span>
          </div>
        </div>

        {/* Nav links */}
        <nav className="flex-1 p-4 space-y-1 overflow-y-auto no-scrollbar">
          {[
            { to: '/', icon: LayoutGrid, label: 'CRM Overview' },
            { to: '/analytics', icon: TrendingUp, label: 'Advanced Analytics' },
            { to: '/inventory', icon: Package, label: 'Stock Registry' },
            { to: '/orders', icon: ShoppingBag, label: 'Sales & Orders' },
            { to: '/repairs', icon: Wrench, label: 'Repair Board' },
            { to: '/customers', icon: Users, label: 'Customer Database' },
            { to: '/technicians', icon: Hammer, label: 'Artisan Directory' },
            { to: '/finances', icon: DollarSign, label: 'Finances & Fleet' },
          ].map(({ to, icon: Icon, label }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-150 ${
                  isActive
                    ? 'bg-brand-500/10 dark:bg-brand-500/10 text-brand-700 dark:text-brand-300 border-l-2 border-brand-500 font-semibold'
                    : 'text-stone-500 dark:text-slate-400 hover:bg-stone-100 dark:hover:bg-slate-900 hover:text-stone-900 dark:hover:text-slate-200'
                }`
              }
            >
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-stone-200 dark:border-slate-800/80 bg-stone-50/60 dark:bg-slate-900/10 text-[10px] text-stone-400 dark:text-slate-500 space-y-1 font-mono">
          <div>Enterprise Client Platform</div>
          <div>v1.0.4 • Chhattisgarh, IN</div>
        </div>
      </aside>

      {/* ─── Main Panel ─── */}
      <div className="flex-1 flex flex-col min-w-0">

        {/* Topbar */}
        <header className="h-[70px] border-b border-stone-200 dark:border-slate-800/80 bg-white/90 dark:bg-slate-950/90 backdrop-blur px-6 flex justify-between items-center gap-4 z-10 shadow-sm dark:shadow-none">

          {/* Role context pill */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-stone-400 dark:text-slate-500 font-semibold tracking-wider uppercase font-mono">Context:</span>
            <span className="text-xs bg-stone-100 dark:bg-slate-900 text-stone-700 dark:text-slate-300 py-1 px-2.5 rounded-lg border border-stone-200 dark:border-slate-800 font-semibold">
              {activeRole === 'master_admin'
                ? '🔥 Master Admin (Global)'
                : `🏪 ${branches.find(b => b.id === activeRole)?.name || 'Branch Manager'}`}
            </span>
          </div>

          <div className="flex items-center gap-3">
            {/* RBAC Simulator */}
            <div className="flex items-center gap-2.5 bg-stone-50 dark:bg-slate-900/40 border border-stone-200 dark:border-slate-800/80 px-3 py-1.5 rounded-xl">
              <span className="text-xs font-semibold text-stone-400 dark:text-slate-400 flex items-center gap-1.5 whitespace-nowrap">
                <ShieldAlert className="w-3.5 h-3.5 text-brand-500 animate-pulse" />
                RBAC Simulator:
              </span>
              <select
                value={activeRole}
                onChange={e => onRoleChange(e.target.value)}
                className="bg-transparent border-none text-xs font-bold text-brand-600 dark:text-brand-300 outline-none cursor-pointer"
              >
                <option value="master_admin">Master Admin (Global)</option>
                {branches.map(b => (
                  <option key={b.id} value={b.id}>{b.name}</option>
                ))}
              </select>
            </div>

            {/* ─── Theme Toggle ─── */}
            <button
              id="theme-toggle-btn"
              onClick={onThemeToggle}
              title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              className="theme-toggle-btn w-9 h-9 flex items-center justify-center rounded-xl border transition-all duration-200
                bg-stone-100 dark:bg-slate-800 border-stone-200 dark:border-slate-700
                text-amber-600 dark:text-brand-300
                hover:bg-brand-500/10 dark:hover:bg-brand-500/10
                hover:border-brand-400/50 dark:hover:border-brand-500/50
                shadow-sm hover:shadow-brand-500/15"
            >
              {isDark ? <Sun className="w-4.5 h-4.5 w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
            </button>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-8 overflow-y-auto bg-[#faf8f3] dark:bg-slate-950/40">
          {children}
        </main>
      </div>
    </div>
  );
};
