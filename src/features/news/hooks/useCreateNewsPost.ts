import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { CreateNewsPostDto } from '@/types/publication.types';

export function useCreateNewsPost() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateNewsPostDto) => api.post(E.news.list, dto).then((response) => response.data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['news'] });
      enqueueSnackbar('Actualite creee', { variant: 'success' });
    },
  });
}
