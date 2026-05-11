import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useUnreadCount() {
  return useQuery({
    queryKey: queryKeys.notifications.unreadCount,
    queryFn: () => api.get<ApiResponse<{ count: number }>>(E.notifications.unreadCount).then((r) => r.data),
    refetchInterval: 30000,
  });
}
