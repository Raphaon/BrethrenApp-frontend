import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import { ApiResponse } from '@/types/api.types';
import { TenantUsage } from '@/types/tenant.types';

export function useTenantUsage() {
  return useQuery({
    queryKey: queryKeys.tenants.usage,
    queryFn: () => api.get<ApiResponse<TenantUsage>>(E.tenants.usage).then((r) => r.data.data),
  });
}
