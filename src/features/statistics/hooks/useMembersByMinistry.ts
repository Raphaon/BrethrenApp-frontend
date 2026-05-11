import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useMembersByMinistry(filter?: { assemblyId?: string }) {
  return useQuery({
    queryKey: queryKeys.statistics.byMinistry(filter),
    queryFn: () => api.get<ApiResponse<{ ministry: string; type: string; count: number }[]>>(E.statistics.byMinistry, { params: filter }).then((r) => r.data),
  });
}
