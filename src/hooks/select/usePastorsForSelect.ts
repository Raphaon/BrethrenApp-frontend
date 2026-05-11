import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { ApiPaginatedResponse } from '@/types/api.types';

interface SelectOption { id: string; name: string; }

export function usePastorsForSelect(assemblyId?: string | null) {
  return useQuery({
    queryKey: ['select', 'pastors', assemblyId ?? 'all'],
    queryFn: () =>
      api.get<ApiPaginatedResponse<{ id: string; member?: { firstName: string; lastName: string } | null; title?: string | null }>>(
        E.pastors.list,
        { params: { limit: 200, ...(assemblyId ? { assemblyId } : {}) } }
      ).then((r) =>
        r.data.data.map((p): SelectOption => ({
          id: p.id,
          name: p.member
            ? `${p.title ? p.title + ' ' : ''}${p.member.firstName} ${p.member.lastName}`
            : p.id,
        }))
      ),
    staleTime: 3 * 60_000,
  });
}
