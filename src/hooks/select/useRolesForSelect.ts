import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { ApiResponse } from '@/types/api.types';
import { Role } from '@/types/auth.types';

export function useRolesForSelect() {
  return useQuery({
    queryKey: ['select', 'roles'],
    queryFn: () =>
      api.get<ApiResponse<Role[]>>(E.roles.list).then((r) =>
        r.data.data.map((role) => ({ id: role.id, name: role.displayName }))
      ),
    staleTime: 10 * 60_000,
  });
}
