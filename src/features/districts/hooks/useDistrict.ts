import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { District } from '@/types/geography.types';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useDistrict(id: string) {
  return useQuery({
    queryKey: queryKeys.districts.detail(id),
    queryFn: () => api.get<ApiResponse<District>>(E.districts.detail(id)).then((r) => r.data),
    enabled: !!id,
  });
}
