import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export function useUpdateCircular(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: Partial<{ title: string; content: string }>) => api.patch(E.circulars.detail(id), dto).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['circulars'] }); enqueueSnackbar('Circulaire mise à jour', { variant: 'success' }); },
  });
}
