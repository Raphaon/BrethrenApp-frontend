import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useMembersByDistrict(filter?: { regionId?: string }) {
  return useQuery({
    queryKey: queryKeys.statistics.byDistrict(filter),
    queryFn: () => api.get<ApiResponse<{ district: string; count: number }[]>>(E.statistics.byDistrict, { params: filter }).then((r) => r.data),
  });
}
