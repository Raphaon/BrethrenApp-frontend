import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { ApiPaginatedResponse } from '@/types/api.types';

interface SelectOption { id: string; name: string; }

export function useDistrictsForSelect(regionId?: string | null) {
  return useQuery({
    queryKey: ['select', 'districts', regionId ?? 'all'],
    queryFn: () =>
      api.get<ApiPaginatedResponse<SelectOption>>(E.districts.list, {
        params: { limit: 200, ...(regionId ? { regionId } : {}) },
      }).then((r) => r.data.data),
    staleTime: 5 * 60_000,
  });
}
