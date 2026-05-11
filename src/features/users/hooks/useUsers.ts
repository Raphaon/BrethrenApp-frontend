import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { User, UsersFilter } from '@/types/user.types';
import { ApiPaginatedResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useUsers(filter: UsersFilter = {}) {
  return useQuery({
    queryKey: queryKeys.users.list(filter),
    queryFn: () =>
      api.get<ApiPaginatedResponse<User>>(E.users.list, { params: filter }).then((r) => r.data),
  });
}
