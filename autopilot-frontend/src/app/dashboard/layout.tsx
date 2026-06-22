'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/Sidebar';
import { useAuth } from '@/context/AuthContext';
import { ShieldCheck } from 'lucide-react';
import Link from 'next/link';

/**
 * Dashboard layout — never hard-redirects on load.
 * Unauthenticated users see a "demo mode" banner instead of being kicked out.
 * Individual actions inside the dashboard use requireAuth() to gate API calls.
 */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { isLoggedIn, openLoginModal } = useAuth();
  const [hydrated, setHydrated] = useState(false);
  const router = useRouter();

  // Prevent hydration mismatch — auth state is client-only (localStorage)
  useEffect(() => { setHydrated(true); }, []);
  if (!hydrated) return null;

  return (
    <div className="flex min-h-screen bg-slate-950">
      <Sidebar />
      <main className="flex-1 ml-64 min-h-screen overflow-y-auto">

        {/* ── Demo mode banner for unauthenticated visitors ───────────── */}
        {!isLoggedIn && (
          <div className="sticky top-0 z-20 flex items-center justify-between gap-4 px-6 py-2.5
                          bg-amber-500/10 border-b border-amber-500/20 backdrop-blur-sm">
            <div className="flex items-center gap-2.5 text-sm text-amber-300">
              <ShieldCheck className="w-4 h-4 flex-shrink-0" />
              <span>
                <strong>Demo mode</strong> — you&apos;re viewing sample data.
                Real analysis requires authentication.
              </span>
            </div>
            <div className="flex items-center gap-3 flex-shrink-0">
              <button
                onClick={() => openLoginModal(undefined, 'login')}
                className="text-xs font-semibold text-white bg-amber-500 hover:bg-amber-400 px-3 py-1.5 rounded-lg transition-colors">
                Sign In
              </button>
              <button
                onClick={() => openLoginModal(undefined, 'register')}
                className="text-xs font-semibold text-amber-300 hover:text-white border border-amber-500/50 hover:border-amber-400 px-3 py-1.5 rounded-lg transition-colors">
                Create Free Account
              </button>
            </div>
          </div>
        )}

        {children}
      </main>
    </div>
  );
}
