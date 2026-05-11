import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export function useToggleUserStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, activate }: { id: string; activate: boolean }) =>
      api.post(activate ? E.users.activate(id) : E.users.deactivate(id)),
    onSuccess: (_, { activate }) => {
      void qc.invalidateQueries({ queryKey: ['users'] });
      enqueueSnackbar(activate ? 'Utilisateur activé' : 'Utilisateur désactivé', { variant: 'success' });
    },
  });
}
