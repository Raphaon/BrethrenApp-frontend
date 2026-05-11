import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import { ApiResponse } from '@/types/api.types';
import { Tenant } from '@/types/tenant.types';

export function useCurrentTenant() {
  return useQuery({
    queryKey: queryKeys.tenants.me,
    queryFn: () => api.get<ApiResponse<Tenant>>(E.tenants.me).then((r) => r.data.data),
  });
}
