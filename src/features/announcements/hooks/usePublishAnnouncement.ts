import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export function usePublishAnnouncement() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.post(E.announcements.publish(id)).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['announcements'] }); enqueueSnackbar('Annonce publiée', { variant: 'success' }); },
  });
}
