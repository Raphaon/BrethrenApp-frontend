'use client';

import { Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Box, Button, CircularProgress, Paper, Stack, TextField, Typography } from '@mui/material';
import { useForm } from 'react-hook-form';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { useAuthStore } from '@/store/authStore';
import { setRefreshTokenCookie } from '@/lib/auth/tokenManager';

interface FormValues {
  firstName: string;
  lastName: string;
  password: string;
  confirm: string;
}

function AcceptInviteContent() {
  const params = useSearchParams();
  const router = useRouter();
  const { setAuth, setAccessToken } = useAuthStore();
  const token = params.get('token');

  const { register, handleSubmit, watch, formState: { errors, isSubmitting } } = useForm<FormValues>();

  const onSubmit = async (data: FormValues) => {
    if (!token) return;
    const res = await api.post<{ data: { accessToken: string; refreshToken: string; user: any } }>(
      E.auth.acceptInvite,
      { token, firstName: data.firstName, lastName: data.lastName, password: data.password },
    );
    const { accessToken, refreshToken, user } = res.data.data;
    await setRefreshTokenCookie(refreshToken);
    setAuth(user, accessToken);
    router.push('/dashboard');
  };

  if (!token) {
    return (
      <Box minHeight="100vh" display="flex" alignItems="center" justifyContent="center">
        <Typography color="error">Lien d&apos;invitation manquant ou invalide.</Typography>
      </Box>
    );
  }

  return (
    <Box minHeight="100vh" display="flex" alignItems="center" justifyContent="center" bgcolor="background.default">
      <Paper elevation={3} sx={{ p: 5, maxWidth: 440, width: '100%', borderRadius: 3 }}>
        <Typography variant="h5" fontWeight={700} gutterBottom>Créer votre compte</Typography>
        <Typography color="text.secondary" mb={3}>
          Complétez votre profil pour rejoindre l&apos;organisation.
        </Typography>

        <Box component="form" onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={2}>
            <TextField
              {...register('firstName', { required: 'Prénom requis' })}
              label="Prénom"
              size="small"
              fullWidth
              error={!!errors.firstName}
              helperText={errors.firstName?.message}
            />
            <TextField
              {...register('lastName', { required: 'Nom requis' })}
              label="Nom"
              size="small"
              fullWidth
              error={!!errors.lastName}
              helperText={errors.lastName?.message}
            />
            <TextField
              {...register('password', { required: 'Mot de passe requis', minLength: { value: 8, message: '8 caractères minimum' } })}
              label="Mot de passe"
              type="password"
              size="small"
              fullWidth
              error={!!errors.password}
              helperText={errors.password?.message}
            />
            <TextField
              {...register('confirm', { validate: (v) => v === watch('password') || 'Les mots de passe ne correspondent pas' })}
              label="Confirmer le mot de passe"
              type="password"
              size="small"
              fullWidth
              error={!!errors.confirm}
              helperText={errors.confirm?.message}
            />
            <Button type="submit" variant="contained" fullWidth disabled={isSubmitting} sx={{ mt: 1 }}>
              {isSubmitting ? <CircularProgress size={20} /> : 'Créer mon compte'}
            </Button>
          </Stack>
        </Box>
      </Paper>
    </Box>
  );
}

export default function AcceptInvitePage() {
  return (
    <Suspense
      fallback={
        <Box minHeight="100vh" display="flex" alignItems="center" justifyContent="center" bgcolor="background.default">
          <CircularProgress size={48} />
        </Box>
      }
    >
      <AcceptInviteContent />
    </Suspense>
  );
}
