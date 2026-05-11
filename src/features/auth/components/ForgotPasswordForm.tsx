'use client';

import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useState } from 'react';
import { Button, Alert, CircularProgress } from '@mui/material';
import { RHFTextField } from '@/components/forms/RHFTextField';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

const schema = z.object({ email: z.string().email('Email invalide') });
type FormData = z.infer<typeof schema>;

export function ForgotPasswordForm() {
  const [sent, setSent] = useState(false);
  const methods = useForm<FormData>({ resolver: zodResolver(schema) });
  const { handleSubmit, formState: { isSubmitting } } = methods;

  const onSubmit = async (data: FormData) => {
    try {
      await api.post(E.auth.forgotPassword, data);
    } catch { /* anti-énumération : toujours afficher succès */ }
    setSent(true);
  };

  if (sent) {
    return (
      <Alert severity="success">
        Si cette adresse est enregistrée, vous recevrez un email dans quelques minutes.
      </Alert>
    );
  }

  return (
    <FormProvider {...methods}>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <RHFTextField name="email" label="Adresse email" type="email" sx={{ mb: 3 }} autoFocus />
        <Button type="submit" variant="contained" fullWidth size="large" disabled={isSubmitting}
          startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : undefined}>
          Envoyer le lien
        </Button>
      </form>
    </FormProvider>
  );
}
