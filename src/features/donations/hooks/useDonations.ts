import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import { ApiPaginatedResponse } from '@/types/api.types';
import { Donation } from '@/types/donation.types';

interface Filters {
  status?: string;
  method?: string;
  assemblyId?: string;
  memberId?: string;
  page?: number;
  limit?: number;
}

export function useDonations(filters: Filters = {}) {
  return useQuery({
    queryKey: queryKeys.donations.list(filters),
    queryFn: () =>
      api.get<ApiPaginatedResponse<Donation>>(E.donations.list, { params: filters }).then((r) => r.data),
  });
}
