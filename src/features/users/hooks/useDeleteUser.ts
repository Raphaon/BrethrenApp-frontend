import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(E.users.detail(id)),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['users'] });
      enqueueSnackbar('Utilisateur supprimé', { variant: 'success' });
    },
  });
}
