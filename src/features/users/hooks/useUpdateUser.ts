import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { UpdateUserDto, User } from '@/types/user.types';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useUpdateUser(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpdateUserDto) =>
      api.patch<ApiResponse<User>>(E.users.detail(id), dto).then((r) => r.data.data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: queryKeys.users.detail(id) });
      void qc.invalidateQueries({ queryKey: ['users'] });
      enqueueSnackbar('Utilisateur mis à jour', { variant: 'success' });
    },
  });
}
