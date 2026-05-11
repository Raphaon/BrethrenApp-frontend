import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { DashboardStats } from '@/types/statistics.types';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useDashboardStats(enabled = true) {
  return useQuery({
    queryKey: queryKeys.statistics.dashboard,
    queryFn: () => api.get<ApiResponse<DashboardStats>>(E.statistics.dashboard).then((r) => r.data.data),
    enabled,
  });
}
