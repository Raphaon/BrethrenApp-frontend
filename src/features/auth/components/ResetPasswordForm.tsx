'use client';

import { useForm, FormProvider, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState, useEffect } from 'react';
import { Button, Alert, CircularProgress, Box, Typography, InputAdornment, IconButton } from '@mui/material';
import { Eye, EyeOff, Check, X } from 'lucide-react';
import { useRouter, useSearchParams } from 'next/navigation';
import { RHFTextField } from '@/components/forms/RHFTextField';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

const pwdSchema = z
  .string()
  .min(8, 'Min. 8 caractères')
  .regex(/[A-Z]/, 'Au moins une majuscule')
  .regex(/[0-9]/, 'Au moins un chiffre');

const schema = z
  .object({
    password: pwdSchema,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Les mots de passe ne correspondent pas',
    path: ['confirmPassword'],
  });

type FormData = z.infer<typeof schema>;

function StrengthCheck({ label, ok }: { label: string; ok: boolean }) {
  return (
    <Box display="flex" alignItems="center" gap={0.5}>
      {ok ? <Check size={12} color="#2E7D32" /> : <X size={12} color="#C62828" />}
      <Typography variant="caption" color={ok ? 'success.main' : 'text.secondary'}>{label}</Typography>
    </Box>
  );
}

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams?.get('token') ?? '';
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [tokenError, setTokenError] = useState<string | null>(null);

  const methods = useForm<FormData>({ resolver: zodResolver(schema) });
  const { handleSubmit, setError, control, formState: { isSubmitting, errors } } = methods;

  const passwordValue = useWatch({ control, name: 'password', defaultValue: '' });
  const has8 = (passwordValue ?? '').length >= 8;
  const hasUpper = /[A-Z]/.test(passwordValue ?? '');
  const hasDigit = /[0-9]/.test(passwordValue ?? '');

  useEffect(() => {
    if (!token) {
      setTokenError('Lien invalide ou manquant. Demandez un nouveau lien de réinitialisation.');
    }
  }, [token]);

  const onSubmit = async (data: FormData) => {
    try {
      await api.post(E.auth.resetPassword, { token, password: data.password, confirmPassword: data.confirmPassword });
      router.push('/login?reset=1');
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setError('root', { message: axiosErr.response?.data?.message ?? 'Lien invalide ou expiré. Demandez un nouveau lien.' });
    }
  };

  if (tokenError) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {tokenError}
      </Alert>
    );
  }

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        {errors.root && <Alert severity="error" sx={{ mb: 2 }}>{errors.root.message}</Alert>}

        <RHFTextField
          name="password"
          label="Nouveau mot de passe"
          type={showPassword ? 'text' : 'password'}
          sx={{ mb: 1 }}
          autoFocus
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

        <Box sx={{ mb: 2, pl: 0.5 }}>
          <StrengthCheck label="8 caractères minimum" ok={has8} />
          <StrengthCheck label="Au moins une majuscule" ok={hasUpper} />
          <StrengthCheck label="Au moins un chiffre" ok={hasDigit} />
        </Box>

        <RHFTextField
          name="confirmPassword"
          label="Confirmer le mot de passe"
          type={showConfirm ? 'text' : 'password'}
          sx={{ mb: 3 }}
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <IconButton size="small" onClick={() => setShowConfirm((v) => !v)} edge="end">
                  {showConfirm ? <EyeOff size={16} /> : <Eye size={16} />}
                </IconButton>
              </InputAdornment>
            ),
          }}
        />

        <Button
          type="submit"
          variant="contained"
          fullWidth
          size="large"
          disabled={isSubmitting || !has8 || !hasUpper || !hasDigit}
          startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : undefined}
        >
          {isSubmitting ? 'Réinitialisation…' : 'Réinitialiser le mot de passe'}
        </Button>
      </form>
    </FormProvider>
  );
}
