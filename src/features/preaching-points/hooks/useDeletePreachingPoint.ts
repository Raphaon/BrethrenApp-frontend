import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export function useDeletePreachingPoint() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(E.preachingPoints.detail(id)).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['preachingPoints'] }); enqueueSnackbar('Point de prêche supprimé', { variant: 'success' }); },
  });
}
