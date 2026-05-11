import { useMutation } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

interface ChangePasswordDto { currentPassword: string; newPassword: string }

export function useChangePassword() {
  return useMutation({
    mutationFn: (dto: ChangePasswordDto) => api.post(E.auth.changePassword, dto).then((r) => r.data),
    onSuccess: () => {
      enqueueSnackbar('Mot de passe modifié avec succès', { variant: 'success' });
    },
  });
}
