import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { PreachingPoint } from '@/types/geography.types';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function usePreachingPoint(id: string) {
  return useQuery({
    queryKey: queryKeys.preachingPoints.detail(id),
    queryFn: () => api.get<ApiResponse<PreachingPoint>>(E.preachingPoints.detail(id)).then((r) => r.data),
    enabled: !!id,
  });
}
