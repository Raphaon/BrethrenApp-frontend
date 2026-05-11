import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import E from '@/lib/api/endpoints';

export function useRemoveRole(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (roleId: string) => api.delete(E.users.removeRole(userId, roleId)),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.users.detail(userId) });
      enqueueSnackbar('Rôle retiré', { variant: 'success' });
    },
  });
}
