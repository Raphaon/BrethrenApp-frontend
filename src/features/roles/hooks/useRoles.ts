import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { Role } from '@/types/auth.types';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useRoles() {
  return useQuery({
    queryKey: queryKeys.roles.list,
    queryFn: () => api.get<ApiResponse<Role[]>>(E.roles.list).then((r) => r.data),
  });
}
