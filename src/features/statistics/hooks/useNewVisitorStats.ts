import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { ApiPaginatedResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useNewVisitorStats(enabled = true) {
  const active = useQuery({
    queryKey: ['newVisitors', 'stats', 'active'],
    queryFn: () =>
      api
        .get<ApiPaginatedResponse<unknown>>(E.newVisitors.list, { params: { limit: 1, page: 1 } })
        .then((r) => r.data.pagination.total),
    enabled,
  });

  const integrated = useQuery({
    queryKey: ['newVisitors', 'stats', 'integrated'],
    queryFn: () =>
      api
        .get<ApiPaginatedResponse<unknown>>(E.newVisitors.list, {
          params: { status: 'INTEGRATED', limit: 1, page: 1 },
        })
        .then((r) => r.data.pagination.total),
    enabled,
  });

  return {
    activeCount: active.data ?? 0,
    integratedCount: integrated.data ?? 0,
    isLoading: active.isLoading || integrated.isLoading,
  };
}
