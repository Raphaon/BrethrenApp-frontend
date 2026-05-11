import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export function useArchiveNewsPost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.post(E.news.archive(id)).then((response) => response.data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['news'] });
      enqueueSnackbar('Actualite archivee', { variant: 'success' });
    },
  });
}
