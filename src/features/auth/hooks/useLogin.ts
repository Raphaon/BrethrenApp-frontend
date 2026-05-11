import { useMutation } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import { useAuthStore } from '@/store/authStore';
import E from '@/lib/api/endpoints';
import { setRefreshTokenCookie } from '@/lib/auth/tokenManager';
import { AuthUser } from '@/types/auth.types';

interface LoginDto { email: string; password: string }
interface LoginResponse { accessToken: string; refreshToken: string; user: AuthUser }

export function useLogin() {
  const setAuth = useAuthStore((s) => s.setAuth);

  return useMutation({
    mutationFn: (dto: LoginDto) =>
      api.post<{ success: boolean; data: LoginResponse }>(E.auth.login, dto).then((r) => r.data.data),
    onSuccess: async (data) => {
      await setRefreshTokenCookie(data.refreshToken);
      setAuth(data.user, data.accessToken);
    },
    onError: () => {
      enqueueSnackbar('Identifiants incorrects', { variant: 'error' });
    },
  });
}
