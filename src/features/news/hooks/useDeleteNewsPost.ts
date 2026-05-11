import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export function useDeleteNewsPost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(E.news.detail(id)).then((response) => response.data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['news'] });
      enqueueSnackbar('Actualite supprimee', { variant: 'success' });
    },
  });
}
