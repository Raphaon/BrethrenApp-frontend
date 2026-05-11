import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export function useMarkAllAsRead() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.post(E.notifications.markAllRead),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['notifications'] }); enqueueSnackbar('Toutes les notifications marquées comme lues', { variant: 'success' }); },
  });
}
