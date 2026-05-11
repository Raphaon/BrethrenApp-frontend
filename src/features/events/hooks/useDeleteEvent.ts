import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export function useDeleteEvent() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(E.events.detail(id)),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['events'] }); enqueueSnackbar('Événement annulé', { variant: 'success' }); },
  });
}
