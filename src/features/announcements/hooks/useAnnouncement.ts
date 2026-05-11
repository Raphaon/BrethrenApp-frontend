import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { Announcement } from '@/types/publication.types';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useAnnouncement(id: string) {
  return useQuery({
    queryKey: queryKeys.announcements.detail(id),
    queryFn: () => api.get<ApiResponse<Announcement>>(E.announcements.detail(id)).then((r) => r.data),
    enabled: !!id,
  });
}
