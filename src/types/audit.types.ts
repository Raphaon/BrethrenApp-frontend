import { AuditAction } from './enums';

export interface AuditLog {
  id: string;
  actorId: string;
  actor?: { id: string; firstName: string; lastName: string; email: string };
  action: AuditAction;
  entityType: string;
  entityId: string;
  oldValues?: Record<string, unknown> | null;
  newValues?: Record<string, unknown> | null;
  ipAddress?: string | null;
  userAgent?: string | null;
  createdAt: string;
}
