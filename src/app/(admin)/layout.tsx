import { AuthGuard } from '@/lib/auth/guards';
import { AuthProvider } from '@/providers/AuthProvider';
import { AppShell } from '@/components/layout/AppShell';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <AuthGuard>
        <AppShell>
          <ErrorBoundary>{children}</ErrorBoundary>
        </AppShell>
      </AuthGuard>
    </AuthProvider>
  );
}
