import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import { PastorStatus } from '@/types/enums';
import E from '@/lib/api/endpoints';

export interface UpdatePastorDto { title?: string; ordainedAt?: string; assemblyId?: string; status?: PastorStatus }

export function useUpdatePastor(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpdatePastorDto) => api.patch(E.pastors.detail(id), dto).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['pastors'] }); enqueueSnackbar('Pasteur mis à jour', { variant: 'success' }); },
  });
}
