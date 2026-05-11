import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { RegionStats } from '@/types/statistics.types';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useMembersByRegion(enabled = true) {
  return useQuery({
    queryKey: queryKeys.statistics.byRegion,
    queryFn: () => api.get<ApiResponse<RegionStats[]>>(E.statistics.byRegion).then((r) => r.data.data),
    enabled,
  });
}
