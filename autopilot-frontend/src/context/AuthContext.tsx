'use client';
import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import { authAPI } from '@/lib/api';
import { saveAuth, getUser, clearAuth, AuthUser } from '@/lib/auth';

// ── Types ──────────────────────────────────────────────────────────────────────
export interface PendingAction {
  type: string;
  label?: string;
  payload?: unknown;
  callback: () => void | Promise<void>;
}

interface AuthContextValue {
  user: AuthUser | null;
  isLoggedIn: boolean;
  isModalOpen: boolean;
  modalTab: 'login' | 'register';
  pendingAction: PendingAction | null;
  openLoginModal: (action?: PendingAction, tab?: 'login' | 'register') => void;
  closeLoginModal: () => void;
  login: (email: string, password: string) => Promise<void>;
  register: (tenantName: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

// ── Context ───────────────────────────────────────────────────────────────────
const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalTab, setModalTab] = useState<'login' | 'register'>('login');
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null);

  // Hydrate from localStorage once (client only)
  useEffect(() => {
    setUser(getUser());
  }, []);

  const openLoginModal = useCallback(
    (action?: PendingAction, tab: 'login' | 'register' = 'login') => {
      if (action) setPendingAction(action);
      setModalTab(tab);
      setIsModalOpen(true);
    },
    []
  );

  const closeLoginModal = useCallback(() => {
    setIsModalOpen(false);
    // Don't clear pendingAction immediately — give resume logic time to fire
    setTimeout(() => setPendingAction(null), 300);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await authAPI.login({ email, password });
      const userData: AuthUser = { ...res.data, email };
      saveAuth(userData);
      setUser(userData);
      setIsModalOpen(false);

      // ── Resume queued action after a short tick so modal can close ───────
      const action = pendingAction;
      setTimeout(() => {
        if (action) {
          action.callback();
          setPendingAction(null);
        }
      }, 150);
    },
    [pendingAction]
  );

  const register = useCallback(
    async (tenantName: string, email: string, password: string) => {
      const res = await authAPI.register({ tenant_name: tenantName, email, password });
      const userData: AuthUser = { ...res.data, email };
      saveAuth(userData);
      setUser(userData);
      setIsModalOpen(false);

      const action = pendingAction;
      setTimeout(() => {
        if (action) {
          action.callback();
          setPendingAction(null);
        }
      }, 150);
    },
    [pendingAction]
  );

  const logout = useCallback(() => {
    clearAuth();
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{
      user,
      isLoggedIn: !!user,
      isModalOpen,
      modalTab,
      pendingAction,
      openLoginModal,
      closeLoginModal,
      login,
      register,
      logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

// ── Hook ──────────────────────────────────────────────────────────────────────
export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
