import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import { useAuthStore } from '@/store/authStore';
import E from '@/lib/api/endpoints';

export interface UpdateProfileDto { firstName?: string; lastName?: string; phone?: string; avatar?: string | null }

export function useUpdateProfile() {
  const qc = useQueryClient();
  const setAuth = useAuthStore((s) => s.setAuth);
  const token = useAuthStore((s) => s.accessToken);

  return useMutation({
    mutationFn: (dto: UpdateProfileDto) => api.patch(E.users.detail('me'), dto).then((r) => r.data),
    onSuccess: (data) => {
      void qc.invalidateQueries({ queryKey: ['auth', 'me'] });
      if (token && data.data) setAuth(data.data, token);
      enqueueSnackbar('Profil mis à jour', { variant: 'success' });
    },
  });
}
