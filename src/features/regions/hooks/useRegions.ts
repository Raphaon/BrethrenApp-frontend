import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { Region } from '@/types/geography.types';
import { ApiPaginatedResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

interface Filter { search?: string; status?: string; page?: number; limit?: number; }

export function useRegions(filter: Filter = {}) {
  return useQuery({
    queryKey: queryKeys.regions.list(filter),
    queryFn: () => api.get<ApiPaginatedResponse<Region>>(E.regions.list, { params: filter }).then((r) => r.data),
  });
}
