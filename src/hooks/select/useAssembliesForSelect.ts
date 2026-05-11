import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { ApiPaginatedResponse } from '@/types/api.types';

interface SelectOption { id: string; name: string; }

export function useAssembliesForSelect(districtId?: string | null, regionId?: string | null) {
  return useQuery({
    queryKey: ['select', 'assemblies', districtId ?? 'all', regionId ?? 'all'],
    queryFn: () =>
      api.get<ApiPaginatedResponse<SelectOption>>(E.assemblies.list, {
        params: {
          limit: 200,
          ...(districtId ? { districtId } : {}),
          ...(regionId && !districtId ? { regionId } : {}),
        },
      }).then((r) => r.data.data),
    staleTime: 5 * 60_000,
  });
}
