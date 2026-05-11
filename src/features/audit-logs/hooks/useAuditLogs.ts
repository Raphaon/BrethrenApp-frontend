import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { AuditLog } from '@/types/audit.types';
import { ApiPaginatedResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

interface Filter { actorId?: string; action?: string; entityType?: string; from?: string; to?: string; page?: number; limit?: number; }

export function useAuditLogs(filter: Filter = {}) {
  return useQuery({
    queryKey: queryKeys.auditLogs.list(filter),
    queryFn: () => api.get<ApiPaginatedResponse<AuditLog>>(E.auditLogs.list, { params: filter }).then((r) => r.data),
  });
}
