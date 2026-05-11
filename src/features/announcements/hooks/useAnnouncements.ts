import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { Announcement } from '@/types/publication.types';
import { ApiPaginatedResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export interface AnnouncementsFilter { search?: string; level?: string; status?: string; page?: number; limit?: number }

export function useAnnouncements(filter: AnnouncementsFilter = {}) {
  return useQuery({
    queryKey: queryKeys.announcements.list(filter),
    queryFn: () => api.get<ApiPaginatedResponse<Announcement>>(E.announcements.list, { params: filter }).then((r) => r.data),
  });
}
