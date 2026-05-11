import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export function useSyncRolePermissions(roleId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (permissionIds: string[]) =>
      api.put(E.roles.permissions(roleId), { permissionIds }).then((r) => r.data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['roles'] });
      enqueueSnackbar('Permissions synchronisées', { variant: 'success' });
    },
  });
}
