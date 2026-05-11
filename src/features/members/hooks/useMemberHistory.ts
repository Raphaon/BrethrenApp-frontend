import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { MemberHistory } from '@/types/member.types';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useMemberHistory(id: string) {
  return useQuery({
    queryKey: queryKeys.members.history(id),
    queryFn: () => api.get<ApiResponse<MemberHistory>>(E.members.history(id)).then((r) => r.data.data),
    enabled: !!id,
  });
}
