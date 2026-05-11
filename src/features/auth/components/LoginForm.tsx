'use client';

import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { Button, Alert, CircularProgress, InputAdornment, IconButton, Box, Link as MuiLink, Tooltip } from '@mui/material';
import { Eye, EyeOff } from 'lucide-react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { RHFTextField } from '@/components/forms/RHFTextField';
import { useAuthStore } from '@/store/authStore';
import { setRefreshTokenCookie } from '@/lib/auth/tokenManager';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { ApiResponse } from '@/types/api.types';
import { LoginResponse } from '@/types/auth.types';

const schema = z.object({
  email: z.string().email('Email invalide'),
  password: z.string().min(1, 'Mot de passe requis'),
});

type FormData = z.infer<typeof schema>;

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setAuth } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const methods = useForm<FormData>({ resolver: zodResolver(schema) });
  const { handleSubmit, formState: { isSubmitting } } = methods;

  const onSubmit = async (data: FormData) => {
    setErrorMsg(null);
    try {
      const res = await api.post<ApiResponse<LoginResponse>>(E.auth.login, data);
      const { accessToken, refreshToken, user } = res.data.data;
      await setRefreshTokenCookie(refreshToken);
      setAuth(user, accessToken);

      const rawRedirect = searchParams?.get('redirect') ?? '/dashboard';
      const safeRedirect = rawRedirect.startsWith('/') && !rawRedirect.startsWith('//') ? rawRedirect : '/dashboard';
      router.push(safeRedirect);
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string }; status?: number } };

      if (!axiosErr.response) {
        setErrorMsg(err instanceof Error ? err.message : 'Service indisponible. Verifiez votre connexion ou reessayez plus tard.');
      } else if (axiosErr.response.status === 401 || axiosErr.response.status === 403) {
        setErrorMsg('Identifiants incorrects. Verifiez votre email et mot de passe.');
      } else {
        setErrorMsg(axiosErr.response.data?.message ?? 'Une erreur est survenue. Reessayez.');
      }
    }
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        {errorMsg && <Alert severity="error" sx={{ mb: 2 }}>{errorMsg}</Alert>}

        <RHFTextField name="email" label="Adresse email" type="email" sx={{ mb: 2 }} autoComplete="email" autoFocus />

        <RHFTextField
          name="password"
          label="Mot de passe"
          type={showPassword ? 'text' : 'password'}
          sx={{ mb: 3 }}
          autoComplete="current-password"
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <Tooltip title={showPassword ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}>
                  <IconButton size="small" onClick={() => setShowPassword((v) => !v)} edge="end">
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </IconButton>
                </Tooltip>
              </InputAdornment>
            ),
          }}
        />

        <Button
          type="submit"
          variant="contained"
          fullWidth
          size="large"
          disabled={isSubmitting}
          startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : undefined}
        >
          {isSubmitting ? 'Connexion en cours...' : 'Se connecter'}
        </Button>
        <Box textAlign="center" mt={2}>
          <MuiLink component={Link} href="/forgot-password" variant="body2">
            Mot de passe oublie ?
          </MuiLink>
        </Box>
        <Box textAlign="center" mt={1}>
          <MuiLink component={Link} href="/documentation" variant="body2">
            Consulter la documentation
          </MuiLink>
        </Box>
        <Box textAlign="center" mt={1}>
          <MuiLink component={Link} href="/signup" variant="body2">
            Creer mon espace gratuitement
          </MuiLink>
        </Box>
      </form>
    </FormProvider>
  );
}
