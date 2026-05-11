import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function usePermissionModules() {
  return useQuery({
    queryKey: queryKeys.permissions.modules,
    queryFn: () => api.get<ApiResponse<string[]>>(E.permissions.modules).then((r) => r.data),
  });
}
