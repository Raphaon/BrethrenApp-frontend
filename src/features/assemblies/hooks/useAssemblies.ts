import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { Assembly } from '@/types/geography.types';
import { ApiPaginatedResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export interface AssembliesFilter { search?: string; districtId?: string; regionId?: string; status?: string; page?: number; limit?: number }

export function useAssemblies(filter: AssembliesFilter = {}) {
  return useQuery({
    queryKey: queryKeys.assemblies.list(filter),
    queryFn: () => api.get<ApiPaginatedResponse<Assembly>>(E.assemblies.list, { params: filter }).then((r) => r.data),
  });
}
