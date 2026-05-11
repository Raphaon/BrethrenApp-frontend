import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { District } from '@/types/geography.types';
import { ApiPaginatedResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export interface DistrictsFilter { search?: string; regionId?: string; status?: string; page?: number; limit?: number }

export function useDistricts(filter: DistrictsFilter = {}) {
  return useQuery({
    queryKey: queryKeys.districts.list(filter),
    queryFn: () => api.get<ApiPaginatedResponse<District>>(E.districts.list, { params: filter }).then((r) => r.data),
  });
}
