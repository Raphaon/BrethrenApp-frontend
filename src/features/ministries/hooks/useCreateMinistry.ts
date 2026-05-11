import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import { MinistryType } from '@/types/enums';
import E from '@/lib/api/endpoints';

export interface CreateMinistryDto { name: string; assemblyId: string; description?: string; type?: MinistryType; leaderId?: string }

export function useCreateMinistry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateMinistryDto) => api.post(E.ministries.list, dto).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['ministries'] }); enqueueSnackbar('Ministère créé', { variant: 'success' }); },
  });
}
