import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export function useDeleteMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(E.members.detail(id)),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['members'] });
      enqueueSnackbar('Membre désactivé', { variant: 'success' });
    },
  });
}
