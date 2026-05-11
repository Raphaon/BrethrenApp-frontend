import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { Circular } from '@/types/publication.types';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useCircular(id: string) {
  return useQuery({
    queryKey: queryKeys.circulars.detail(id),
    queryFn: () => api.get<ApiResponse<Circular>>(E.circulars.detail(id)).then((r) => r.data),
    enabled: !!id,
  });
}
