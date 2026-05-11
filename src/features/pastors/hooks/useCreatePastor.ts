import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import { PastorStatus } from '@/types/enums';
import E from '@/lib/api/endpoints';

export interface CreatePastorDto { memberId: string; title?: string; ordainedAt?: string; assemblyId?: string; status?: PastorStatus }

export function useCreatePastor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreatePastorDto) => api.post(E.pastors.list, dto).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['pastors'] }); enqueueSnackbar('Pasteur créé', { variant: 'success' }); },
  });
}
