import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { MinistryStats } from '@/types/ministry.types';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useMinistryStats(id: string) {
  return useQuery({
    queryKey: queryKeys.ministries.stats(id),
    queryFn: () => api.get<ApiResponse<MinistryStats>>(E.ministries.stats(id)).then((r) => r.data),
    enabled: !!id,
  });
}
