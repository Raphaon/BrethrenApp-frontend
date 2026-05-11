import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export function useDeleteMinistry() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(E.ministries.detail(id)).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['ministries'] }); enqueueSnackbar('Ministère supprimé', { variant: 'success' }); },
  });
}
