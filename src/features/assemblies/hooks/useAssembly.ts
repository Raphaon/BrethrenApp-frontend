import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { Assembly } from '@/types/geography.types';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useAssembly(id: string) {
  return useQuery({
    queryKey: queryKeys.assemblies.detail(id),
    queryFn: () => api.get<ApiResponse<Assembly>>(E.assemblies.detail(id)).then((r) => r.data),
    enabled: !!id,
  });
}
