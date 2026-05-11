import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

interface UpdateRoleDto { displayName?: string; description?: string; level?: number }

export function useUpdateRole(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpdateRoleDto) => api.patch(E.roles.detail(id), dto).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['roles'] }); enqueueSnackbar('Rôle mis à jour', { variant: 'success' }); },
  });
}
