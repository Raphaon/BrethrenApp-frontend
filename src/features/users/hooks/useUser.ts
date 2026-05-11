import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { User } from '@/types/user.types';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useUser(id: string) {
  return useQuery({
    queryKey: queryKeys.users.detail(id),
    queryFn: () =>
      api.get<ApiResponse<User & { userRoles?: User['roles'] }>>(E.users.detail(id)).then((r) => {
        const raw = r.data.data;
        return { ...raw, roles: raw.roles ?? raw.userRoles ?? [] } as User;
      }),
    enabled: !!id,
  });
}
