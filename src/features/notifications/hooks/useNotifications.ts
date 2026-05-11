import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { Notification } from '@/types/notification.types';
import { ApiPaginatedResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

interface Filter { status?: string; page?: number; limit?: number; }

export function useNotifications(filter: Filter = {}) {
  return useQuery({
    queryKey: queryKeys.notifications.list(filter),
    queryFn: () => api.get<ApiPaginatedResponse<Notification>>(E.notifications.list, { params: filter }).then((r) => r.data),
  });
}
