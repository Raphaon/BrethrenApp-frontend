import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import { AssignmentEntityType } from '@/types/enums';
import E from '@/lib/api/endpoints';

export interface CreateAssignmentDto {
  pastorId: string;
  entityType: AssignmentEntityType;
  assemblyId?: string;
  districtId?: string;
  regionId?: string;
  role?: string;
  startDate: string;
  endDate?: string;
  notes?: string;
}

export function useCreateAssignment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateAssignmentDto) => api.post(E.assignments.list, dto).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['assignments'] }); enqueueSnackbar('Affectation créée', { variant: 'success' }); },
  });
}
