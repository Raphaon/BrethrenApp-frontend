import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { ApiPaginatedResponse } from '@/types/api.types';

interface SelectOption { id: string; name: string; }

export function useMembersForSelect(assemblyId?: string | null) {
  return useQuery({
    queryKey: ['select', 'members', assemblyId ?? 'all'],
    queryFn: () =>
      api.get<ApiPaginatedResponse<{ id: string; firstName: string; lastName: string; matricule: string }>>(
        E.members.list,
        { params: { limit: 300, ...(assemblyId ? { assemblyId } : {}) } }
      ).then((r) =>
        r.data.data.map((m): SelectOption => ({
          id: m.id,
          name: `${m.firstName} ${m.lastName} (${m.matricule})`,
        }))
      ),
    staleTime: 3 * 60_000,
  });
}
