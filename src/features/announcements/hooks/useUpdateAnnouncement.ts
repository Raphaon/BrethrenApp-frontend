import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export function useUpdateAnnouncement(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: Partial<{ title: string; content: string; expiresAt: string }>) => api.patch(E.announcements.detail(id), dto).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['announcements'] }); enqueueSnackbar('Annonce mise à jour', { variant: 'success' }); },
  });
}
