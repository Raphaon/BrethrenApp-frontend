import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { AuthUser } from '@/types/auth.types';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useMe() {
  return useQuery({
    queryKey: queryKeys.auth.me,
    queryFn: () => api.get<ApiResponse<AuthUser>>(E.auth.me).then((r) => r.data.data),
  });
}
