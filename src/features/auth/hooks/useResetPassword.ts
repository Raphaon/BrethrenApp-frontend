import { useMutation } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

interface ResetPasswordDto { token: string; password: string }

export function useResetPassword() {
  return useMutation({
    mutationFn: (dto: ResetPasswordDto) => api.post(E.auth.resetPassword, dto).then((r) => r.data),
    onSuccess: () => {
      enqueueSnackbar('Mot de passe réinitialisé avec succès', { variant: 'success' });
    },
  });
}
