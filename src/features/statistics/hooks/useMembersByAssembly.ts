import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useMembersByAssembly(filter?: { districtId?: string; regionId?: string }) {
  return useQuery({
    queryKey: queryKeys.statistics.byAssembly(filter),
    queryFn: () => api.get<ApiResponse<{ assembly: string; count: number }[]>>(E.statistics.byAssembly, { params: filter }).then((r) => r.data),
  });
}
