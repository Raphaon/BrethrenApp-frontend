import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { Pastor } from '@/types/pastor.types';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function usePastor(id: string) {
  return useQuery({
    queryKey: queryKeys.pastors.detail(id),
    queryFn: () => api.get<ApiResponse<Pastor>>(E.pastors.detail(id)).then((r) => r.data),
    enabled: !!id,
  });
}
