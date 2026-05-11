'use client';

import { usePermissions } from './usePermissions';

interface PermissionGuardProps {
  require: string;
  fallback?: React.ReactNode;
  children: React.ReactNode;
}

export function PermissionGuard({ require, fallback = null, children }: PermissionGuardProps) {
  const { can } = usePermissions();
  if (!can(require)) return <>{fallback}</>;
  return <>{children}</>;
}
