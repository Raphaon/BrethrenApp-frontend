import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { Permission } from '@/types/auth.types';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function usePermissions(filter?: { module?: string }) {
  return useQuery({
    queryKey: queryKeys.permissions.list(filter),
    queryFn: () => api.get<ApiResponse<Permission[]>>(E.permissions.list, { params: filter }).then((r) => r.data),
  });
}
