import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { Transfer } from '@/types/transfer.types';
import { ApiPaginatedResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

interface Filter { status?: string; memberId?: string; page?: number; limit?: number; }

export function useTransfers(filter: Filter = {}) {
  return useQuery({
    queryKey: queryKeys.transfers.list(filter),
    queryFn: () => api.get<ApiPaginatedResponse<Transfer>>(E.transfers.list, { params: filter }).then((r) => r.data),
  });
}
