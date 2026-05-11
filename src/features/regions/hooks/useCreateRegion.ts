import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export function useCreateRegion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: object) => api.post(E.regions.list, dto).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['regions'] }); enqueueSnackbar('Région créée', { variant: 'success' }); },
  });
}
