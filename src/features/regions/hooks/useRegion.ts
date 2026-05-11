import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { Region } from '@/types/geography.types';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useRegion(id: string) {
  return useQuery({
    queryKey: queryKeys.regions.detail(id),
    queryFn: () => api.get<ApiResponse<Region>>(E.regions.detail(id)).then((r) => r.data),
    enabled: !!id,
  });
}
