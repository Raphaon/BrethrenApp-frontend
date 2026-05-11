'use client';

import { useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  IconButton,
  InputAdornment,
  Link as MuiLink,
  Typography,
} from '@mui/material';
import { Eye, EyeOff } from 'lucide-react';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { setRefreshTokenCookie } from '@/lib/auth/tokenManager';
import { useAuthStore } from '@/store/authStore';
import { ApiResponse } from '@/types/api.types';
import { SignupResponse } from '@/types/auth.types';
import { RHFTextField } from '@/components/forms/RHFTextField';

const schema = z.object({
  organizationName: z.string().min(2, 'Nom de l’organisation requis').max(120),
  assemblyName: z.string().min(2, 'Nom de la première assemblée requis').max(120),
  firstName: z.string().min(1, 'Prénom requis').max(60),
  lastName: z.string().min(1, 'Nom requis').max(60),
  email: z.string().email('Email invalide'),
  phone: z.string().max(20).optional(),
  password: z.string().min(8, 'Au moins 8 caractères'),
  country: z.string().max(80).optional(),
  currency: z.string().min(3).max(3),
  language: z.string().min(2).max(8),
  timezone: z.string().min(2).max(80),
});

type FormData = z.infer<typeof schema>;

const defaultValues: FormData = {
  organizationName: '',
  assemblyName: '',
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  password: '',
  country: 'Cameroun',
  currency: 'XAF',
  language: 'fr',
  timezone: 'Africa/Douala',
};

export function SignupForm() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const methods = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues,
  });
  const {
    handleSubmit,
    formState: { isSubmitting },
  } = methods;

  const onSubmit = async (data: FormData) => {
    setErrorMsg(null);
    try {
      const payload = {
        ...data,
        email: data.email.trim().toLowerCase(),
        phone: data.phone?.trim() || null,
      };
      const res = await api.post<ApiResponse<SignupResponse>>(E.public.signup, payload);
      const { accessToken, refreshToken, user } = res.data.data;
      await setRefreshTokenCookie(refreshToken);
      setAuth(user, accessToken);
      router.push('/dashboard');
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string }; status?: number } };
      setErrorMsg(axiosErr.response?.data?.message ?? 'Création impossible pour le moment. Réessayez.');
    }
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        {errorMsg && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {errorMsg}
          </Alert>
        )}

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 2 }}>
          <RHFTextField name="organizationName" label="Organisation" autoFocus sx={{ gridColumn: { xs: '1', sm: '1 / -1' } }} />
          <RHFTextField name="assemblyName" label="Première assemblée" sx={{ gridColumn: { xs: '1', sm: '1 / -1' } }} />
          <RHFTextField name="firstName" label="Prénom" autoComplete="given-name" />
          <RHFTextField name="lastName" label="Nom" autoComplete="family-name" />
          <RHFTextField name="email" label="Adresse email" type="email" autoComplete="email" />
          <RHFTextField name="phone" label="Téléphone" autoComplete="tel" />
          <RHFTextField
            name="password"
            label="Mot de passe"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            sx={{ gridColumn: { xs: '1', sm: '1 / -1' } }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton size="small" onClick={() => setShowPassword((v) => !v)} edge="end">
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />
          <RHFTextField name="country" label="Pays" />
          <RHFTextField name="currency" label="Devise" inputProps={{ maxLength: 3 }} />
          <RHFTextField name="language" label="Langue" inputProps={{ maxLength: 8 }} />
          <RHFTextField name="timezone" label="Fuseau horaire" />
        </Box>

        <Box sx={{ mt: 2.5, p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
          <Typography variant="subtitle2" fontWeight={700}>
            Démarrage avec la formule découverte
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Vous pouvez commencer avec 1 organisation, 1 assemblée, 50 membres et 2 administrateurs.
          </Typography>
        </Box>

        <Button
          type="submit"
          variant="contained"
          fullWidth
          size="large"
          disabled={isSubmitting}
          startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : undefined}
          sx={{ mt: 3 }}
        >
          {isSubmitting ? 'Création en cours...' : 'Créer mon espace'}
        </Button>

        <Box textAlign="center" mt={2}>
          <MuiLink component={Link} href="/login" variant="body2">
            J’ai déjà un compte
          </MuiLink>
        </Box>
      </form>
    </FormProvider>
  );
}
