import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { AssignRoleDto } from '@/types/user.types';
import E from '@/lib/api/endpoints';

export function useAssignRole(userId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: AssignRoleDto) => api.post(E.users.assignRole(userId), dto),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.users.detail(userId) });
      enqueueSnackbar('Rôle assigné', { variant: 'success' });
    },
  });
}
