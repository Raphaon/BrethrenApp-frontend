import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { ApiPaginatedResponse } from '@/types/api.types';

interface SelectOption { id: string; name: string; }

export function useRegionsForSelect() {
  return useQuery({
    queryKey: ['select', 'regions'],
    queryFn: () =>
      api.get<ApiPaginatedResponse<SelectOption>>(E.regions.list, { params: { limit: 200 } })
        .then((r) => r.data.data),
    staleTime: 5 * 60_000,
  });
}
