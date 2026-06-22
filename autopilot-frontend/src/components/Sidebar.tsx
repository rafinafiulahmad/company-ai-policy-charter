'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, FileSearch, History, Settings,
  ShieldCheck, LogOut, ChevronRight, Zap,
  CreditCard, Users, LogIn,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/analyze', label: 'Analyze Policy', icon: FileSearch },
  { href: '/dashboard/history', label: 'History', icon: History },
  { href: '/dashboard/billing', label: 'Billing', icon: CreditCard },
  { href: '/dashboard/admin', label: 'Admin', icon: Users },
  { href: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, isLoggedIn, logout, openLoginModal } = useAuth();

  return (
    <aside className="fixed inset-y-0 left-0 w-64 bg-slate-950 border-r border-slate-800 flex flex-col z-30">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
            <ShieldCheck className="w-5 h-5 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-white">Autopilot</p>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider">AI Compliance</p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
          return (
            <Link key={href} href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                active
                  ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800/70'
              }`}>
              <Icon className={`w-4 h-4 flex-shrink-0 ${active ? 'text-indigo-400' : 'text-slate-500 group-hover:text-white'}`} />
              {label}
              {active && <ChevronRight className="ml-auto w-3.5 h-3.5 text-indigo-400" />}
            </Link>
          );
        })}
      </nav>

      {/* Upgrade CTA */}
      <div className="px-3 pb-3">
        <div className="bg-gradient-to-br from-indigo-600/20 to-violet-600/20 border border-indigo-600/30 rounded-xl p-4 mb-3">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-indigo-400" />
            <span className="text-xs font-semibold text-white">
              {isLoggedIn ? 'Free Plan' : 'Demo Mode'}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 mb-3">
            {isLoggedIn
              ? '3 / 5 analyses used this month.'
              : 'Sign up to unlock real AI analysis.'}
          </p>
          {isLoggedIn ? (
            <Link href="/dashboard/billing"
              className="block w-full text-center text-xs font-semibold py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors">
              Upgrade Now
            </Link>
          ) : (
            <button onClick={() => openLoginModal(undefined, 'register')}
              className="w-full text-xs font-semibold py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors">
              Start Free
            </button>
          )}
        </div>

        {/* User / Sign In */}
        {isLoggedIn ? (
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800">
            <div className="w-7 h-7 rounded-full bg-indigo-600 flex items-center justify-center flex-shrink-0">
              <span className="text-xs font-bold text-white">{user?.email?.[0]?.toUpperCase() ?? 'U'}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium text-white truncate">{user?.email}</p>
              <p className="text-[10px] text-slate-500 truncate">tenant admin</p>
            </div>
            <button onClick={logout} title="Logout"
              className="text-slate-600 hover:text-red-400 transition-colors flex-shrink-0">
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        ) : (
          <button onClick={() => openLoginModal(undefined, 'login')}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-indigo-600/40 transition-colors group">
            <div className="w-7 h-7 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center flex-shrink-0">
              <LogIn className="w-3.5 h-3.5 text-slate-500 group-hover:text-indigo-400 transition-colors" />
            </div>
            <div className="flex-1 min-w-0 text-left">
              <p className="text-xs font-medium text-slate-400 group-hover:text-white transition-colors">Sign in</p>
              <p className="text-[10px] text-slate-600">to access real data</p>
            </div>
          </button>
        )}
      </div>
    </aside>
  );
}
