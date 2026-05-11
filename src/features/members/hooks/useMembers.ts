import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { Member, MembersFilter } from '@/types/member.types';
import { ApiPaginatedResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useMembers(filter: MembersFilter = {}) {
  return useQuery({
    queryKey: queryKeys.members.list(filter),
    queryFn: () =>
      api.get<ApiPaginatedResponse<Member>>(E.members.list, { params: filter }).then((r) => r.data),
  });
}
