import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export function useDeletePastor() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(E.pastors.detail(id)).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['pastors'] }); enqueueSnackbar('Pasteur supprimé', { variant: 'success' }); },
  });
}
