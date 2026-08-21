import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, ArrowLeftRight, Wallet, Tags, PiggyBank, Target, Repeat,
  CreditCard, FileText, BarChart3, Bell, Users, Sparkles, Settings, LogOut, Menu, X,
} from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

const links = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/transactions', label: 'Transactions', icon: ArrowLeftRight },
  { to: '/accounts', label: 'Accounts', icon: Wallet },
  { to: '/categories', label: 'Categories', icon: Tags },
  { to: '/budgets', label: 'Budgets', icon: PiggyBank },
  { to: '/goals', label: 'Goals', icon: Target },
  { to: '/recurring', label: 'Recurring', icon: Repeat },
  { to: '/subscriptions', label: 'Subscriptions', icon: CreditCard },
  { to: '/bills', label: 'Bills', icon: FileText },
  { to: '/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/reports', label: 'Reports', icon: FileText },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/groups', label: 'Shared Expenses', icon: Users },
  { to: '/ai', label: 'AI Assistant', icon: Sparkles },
  { to: '/profile', label: 'Profile', icon: Settings },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const nav = (
    <nav className="flex flex-col gap-1 p-4">
      {links.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${isActive ? 'bg-emerald-500/15 text-emerald-300 shadow-inner shadow-emerald-500/5' : 'text-slate-400 hover:bg-slate-800/80 hover:text-slate-100'}`
          }
        >
          <Icon size={18} /> {label}
        </NavLink>
      ))}
      <button type="button" onClick={handleLogout} className="mt-5 flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-400 hover:bg-red-500/10">
        <LogOut size={18} /> Logout
      </button>
    </nav>
  );

  return (
    <div className="app-shell flex min-h-screen">
      <aside className="hidden w-72 shrink-0 border-r border-slate-800/80 bg-slate-900/75 lg:block">
        <div className="border-b border-slate-800/80 px-6 py-5">
          <h1 className="text-lg font-semibold tracking-tight text-white">Finance Tracker<span className="text-emerald-400">.</span></h1>
          <p className="mt-1 truncate text-xs text-slate-500">{user?.name}</p>
        </div>
        {nav}
      </aside>
      {open && <div className="fixed inset-0 z-40 bg-black/60 lg:hidden" onClick={() => setOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 w-72 transform border-r border-slate-800 bg-slate-900 transition lg:hidden ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex items-center justify-between border-b border-slate-800 p-4">
          <h1 className="font-semibold text-white">Finance Tracker<span className="text-emerald-400">.</span></h1>
          <button type="button" onClick={() => setOpen(false)}><X size={20} /></button>
        </div>
        {nav}
      </aside>
      <main className="flex-1 overflow-auto">
        <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-slate-800/80 bg-slate-950/90 px-4 py-3 backdrop-blur lg:hidden">
          <button type="button" aria-label="Open navigation" className="rounded-lg p-1 text-slate-300 hover:bg-slate-800" onClick={() => setOpen(true)}><Menu size={22} /></button>
          <span className="font-semibold tracking-tight">Finance Tracker<span className="text-emerald-400">.</span></span>
        </header>
        <div className="mx-auto w-full max-w-[1500px] p-4 sm:p-6 lg:p-8"><Outlet /></div>
      </main>
    </div>
  );
}
