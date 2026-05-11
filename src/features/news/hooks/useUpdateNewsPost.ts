import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { UpdateNewsPostDto } from '@/types/publication.types';

export function useUpdateNewsPost(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpdateNewsPostDto) => api.patch(E.news.detail(id), dto).then((response) => response.data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['news'] });
      enqueueSnackbar('Actualite mise a jour', { variant: 'success' });
    },
  });
}
