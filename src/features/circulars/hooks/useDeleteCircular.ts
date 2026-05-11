import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export function useDeleteCircular() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(E.circulars.detail(id)).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['circulars'] }); enqueueSnackbar('Circulaire supprimée', { variant: 'success' }); },
  });
}
