'use client';

import { useEffect } from 'react';
import * as Sentry from '@sentry/nextjs';
import { MuiThemeProvider } from './MuiThemeProvider';
import { QueryProvider } from './QueryProvider';
import { ToastProvider } from './ToastProvider';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { useAuthStore } from '@/store/authStore';
import { ReportBugButton } from '@/components/ui/ReportBugButton';

/**
 * Synchronise l'utilisateur connecte avec Sentry pour lier chaque
 * erreur capturee au compte concerne.
 */
function SentryUserSync() {
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (user) {
      Sentry.setUser({ id: user.id, email: user.email, username: `${user.firstName} ${user.lastName}` });
    } else {
      Sentry.setUser(null);
    }
  }, [user]);

  return null;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ErrorBoundary>
      <QueryProvider>
        <MuiThemeProvider>
          <ToastProvider>
            <SentryUserSync />
            {children}
            <ReportBugButton />
          </ToastProvider>
        </MuiThemeProvider>
      </QueryProvider>
    </ErrorBoundary>
  );
}
