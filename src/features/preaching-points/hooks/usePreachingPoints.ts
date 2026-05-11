import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { PreachingPoint } from '@/types/geography.types';
import { ApiPaginatedResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export interface PreachingPointsFilter { search?: string; assemblyId?: string; status?: string; page?: number; limit?: number }

export function usePreachingPoints(filter: PreachingPointsFilter = {}) {
  return useQuery({
    queryKey: queryKeys.preachingPoints.list(filter),
    queryFn: () => api.get<ApiPaginatedResponse<PreachingPoint>>(E.preachingPoints.list, { params: filter }).then((r) => r.data),
  });
}
