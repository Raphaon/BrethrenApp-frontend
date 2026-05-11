import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { Ministry } from '@/types/ministry.types';
import { ApiPaginatedResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export interface MinistriesFilter { search?: string; assemblyId?: string; type?: string; status?: string; page?: number; limit?: number }

export function useMinistries(filter: MinistriesFilter = {}) {
  return useQuery({
    queryKey: queryKeys.ministries.list(filter),
    queryFn: () => api.get<ApiPaginatedResponse<Ministry>>(E.ministries.list, { params: filter }).then((r) => r.data),
  });
}
