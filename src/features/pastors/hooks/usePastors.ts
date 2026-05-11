import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { Pastor } from '@/types/pastor.types';
import { ApiPaginatedResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export interface PastorsFilter {
  search?: string;
  status?: string;
  assemblyId?: string;
  districtId?: string;
  regionId?: string;
  ordainedAfter?: string;
  ordainedBefore?: string;
  minYearsService?: number;
  maxYearsService?: number;
  page?: number;
  limit?: number;
}

export function usePastors(filter: PastorsFilter = {}) {
  return useQuery({
    queryKey: queryKeys.pastors.list(filter),
    queryFn: () => api.get<ApiPaginatedResponse<Pastor>>(E.pastors.list, { params: filter }).then((r) => r.data),
  });
}
