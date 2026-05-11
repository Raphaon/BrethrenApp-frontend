import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { Assignment } from '@/types/assignment.types';
import { ApiPaginatedResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export interface AssignmentsFilter { search?: string; pastorId?: string; entityType?: string; status?: string; page?: number; limit?: number }

export function useAssignments(filter: AssignmentsFilter = {}) {
  return useQuery({
    queryKey: queryKeys.assignments.list(filter),
    queryFn: () => api.get<ApiPaginatedResponse<Assignment>>(E.assignments.list, { params: filter }).then((r) => r.data),
  });
}
