import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { Ministry } from '@/types/ministry.types';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useMinistry(id: string) {
  return useQuery({
    queryKey: queryKeys.ministries.detail(id),
    queryFn: () => api.get<ApiResponse<Ministry>>(E.ministries.detail(id)).then((r) => r.data),
    enabled: !!id,
  });
}
