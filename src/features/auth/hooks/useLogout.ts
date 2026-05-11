import { useMutation } from '@tanstack/react-query';
import { useAuthStore } from '@/store/authStore';
import { revokeRefreshToken } from '@/lib/auth/tokenManager';

export function useLogout() {
  const { clearAuth, accessToken } = useAuthStore();

  return useMutation({
    mutationFn: async () => {
      // La route Next.js lit le cookie HttpOnly et transmet le refreshToken au backend
      await revokeRefreshToken(accessToken ?? '');
    },
    onSuccess: () => {
      clearAuth();
      window.location.href = '/login';
    },
  });
}
