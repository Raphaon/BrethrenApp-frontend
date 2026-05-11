import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { Event } from '@/types/publication.types';
import { ApiPaginatedResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

interface Filter { search?: string; status?: string; level?: string; from?: string; to?: string; page?: number; limit?: number; }

export function useEvents(filter: Filter = {}) {
  return useQuery({
    queryKey: queryKeys.events.list(filter),
    queryFn: () => api.get<ApiPaginatedResponse<Event>>(E.events.list, { params: filter }).then((r) => r.data),
  });
}
