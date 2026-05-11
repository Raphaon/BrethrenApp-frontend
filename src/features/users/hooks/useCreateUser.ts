import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import { CreateUserDto, User } from '@/types/user.types';
import { ApiResponse } from '@/types/api.types';
import E from '@/lib/api/endpoints';

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateUserDto) =>
      api.post<ApiResponse<User>>(E.users.list, dto).then((r) => r.data.data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['users'] });
      enqueueSnackbar('Utilisateur créé', { variant: 'success' });
    },
  });
}
