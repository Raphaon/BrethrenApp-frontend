import { useMutation } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export function useForgotPassword() {
  return useMutation({
    mutationFn: (email: string) => api.post(E.auth.forgotPassword, { email }).then((r) => r.data),
    onSuccess: () => {
      enqueueSnackbar('Si cet email existe, un lien de réinitialisation a été envoyé.', { variant: 'success' });
    },
  });
}
