import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export function usePublishCircular() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.post(E.circulars.publish(id)).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['circulars'] }); enqueueSnackbar('Circulaire publiée', { variant: 'success' }); },
  });
}
