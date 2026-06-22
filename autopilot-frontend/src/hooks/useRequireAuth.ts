'use client';
import { useCallback } from 'react';
import { useAuth, PendingAction } from '@/context/AuthContext';

/**
 * requireAuth(action)
 *
 * Call this instead of directly calling a protected action.
 * - If user IS logged in → execute callback immediately
 * - If user is NOT logged in → open the login modal, store the callback,
 *   and execute it automatically after login completes
 *
 * @example
 * const { requireAuth } = useRequireAuth();
 *
 * const handleRunAnalysis = () => {
 *   requireAuth({
 *     type: 'RUN_ANALYSIS',
 *     label: 'Run AI Analysis',
 *     callback: () => submitAnalysis(),
 *   });
 * };
 */
export function useRequireAuth() {
  const { isLoggedIn, openLoginModal } = useAuth();

  const requireAuth = useCallback(
    (action: PendingAction) => {
      if (isLoggedIn) {
        // User already logged in — execute immediately
        action.callback();
      } else {
        // Gate the action behind the login modal
        openLoginModal(action, 'login');
      }
    },
    [isLoggedIn, openLoginModal]
  );

  return { requireAuth };
}
