import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { Member } from '@/types/member.types';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useMember(id: string) {
  return useQuery({
    queryKey: queryKeys.members.detail(id),
    queryFn: () => api.get<ApiResponse<Member>>(E.members.detail(id)).then((r) => r.data.data),
    enabled: !!id,
  });
}
