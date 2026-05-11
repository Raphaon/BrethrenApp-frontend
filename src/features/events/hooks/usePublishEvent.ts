import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export function usePublishEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.post(E.events.publish(id)),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['events'] }); enqueueSnackbar('Événement publié', { variant: 'success' }); },
  });
}
