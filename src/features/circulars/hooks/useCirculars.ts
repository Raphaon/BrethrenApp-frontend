import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { Circular } from '@/types/publication.types';
import { ApiPaginatedResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export interface CircularsFilter { search?: string; level?: string; status?: string; page?: number; limit?: number }

export function useCirculars(filter: CircularsFilter = {}) {
  return useQuery({
    queryKey: queryKeys.circulars.list(filter),
    queryFn: () => api.get<ApiPaginatedResponse<Circular>>(E.circulars.list, { params: filter }).then((r) => r.data),
  });
}
