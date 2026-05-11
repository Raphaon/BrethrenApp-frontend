import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export function useDeleteRegion() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(E.regions.detail(id)),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['regions'] }); enqueueSnackbar('Région supprimée', { variant: 'success' }); },
  });
}
