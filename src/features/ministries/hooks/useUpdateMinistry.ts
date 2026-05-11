import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import { MinistryType, EntityStatus } from '@/types/enums';
import E from '@/lib/api/endpoints';

export interface UpdateMinistryDto { name?: string; description?: string; type?: MinistryType; leaderId?: string; status?: EntityStatus }

export function useUpdateMinistry(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpdateMinistryDto) => api.patch(E.ministries.detail(id), dto).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['ministries'] }); enqueueSnackbar('Ministère mis à jour', { variant: 'success' }); },
  });
}
