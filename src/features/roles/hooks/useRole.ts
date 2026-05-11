import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { Role } from '@/types/auth.types';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useRole(id: string) {
  return useQuery({
    queryKey: queryKeys.roles.detail(id),
    queryFn: () => api.get<ApiResponse<Role>>(E.roles.detail(id)).then((r) => r.data),
    enabled: !!id,
  });
}
