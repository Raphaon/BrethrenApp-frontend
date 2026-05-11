import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { MemberEvolutionPoint } from '@/types/statistics.types';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

interface EvolutionFilter {
  from?: string;
  to?: string;
  assemblyId?: string;
}

export function useMembersEvolution(filter: EvolutionFilter = {}, enabled = true) {
  return useQuery({
    queryKey: queryKeys.statistics.evolution(filter),
    queryFn: () =>
      api.get<ApiResponse<MemberEvolutionPoint[]>>(E.statistics.evolution, { params: filter }).then((r) => r.data.data),
    enabled,
  });
}
