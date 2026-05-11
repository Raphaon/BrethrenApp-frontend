'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { refreshAccessToken } from '@/lib/auth/tokenManager';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { AuthUser, UserRole } from '@/types/auth.types';
import { ApiResponse } from '@/types/api.types';
import { Box, CircularProgress } from '@mui/material';
import Image from 'next/image';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { setAuth, clearAuth, setInitializing, isInitializing } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    async function boot() {
      setInitializing(true);
      try {
        const accessToken = await refreshAccessToken();
        if (!accessToken) {
          clearAuth();
          setInitializing(false);
          return;
        }
        useAuthStore.getState().setAccessToken(accessToken);
        const res = await api.get<ApiResponse<AuthUser & { userRoles?: UserRole[] }>>(E.auth.me);
        const raw = res.data.data;
        const user: AuthUser = { ...raw, roles: raw.userRoles ?? raw.roles ?? [] };
        setAuth(user, accessToken);
      } catch {
        clearAuth();
        router.push('/login');
      } finally {
        setInitializing(false);
      }
    }
    void boot();
  }, [clearAuth, router, setAuth, setInitializing]);

  if (isInitializing) {
    return (
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        justifyContent="center"
        minHeight="100vh"
        gap={3}
        sx={{ backgroundColor: 'background.default' }}
      >
        <Image src="/logo.png" alt="BrethrenApp" width={80} height={80} style={{ borderRadius: 12 }} priority />
        <CircularProgress color="primary" />
      </Box>
    );
  }

  return <>{children}</>;
}
