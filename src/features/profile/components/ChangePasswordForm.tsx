'use client';

import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box } from '@mui/material';
import { RHFTextField } from '@/components/forms/RHFTextField';
import { FormActions } from '@/components/forms/FormActions';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { enqueueSnackbar } from 'notistack';

const pwdSchema = z.string().min(8, 'Min. 8 caractères').regex(/[A-Z]/, 'Une majuscule').regex(/[0-9]/, 'Un chiffre');

const schema = z.object({
  currentPassword: z.string().min(1, 'Requis'),
  newPassword: pwdSchema,
  confirmPassword: z.string(),
}).refine((d) => d.newPassword === d.confirmPassword, { message: 'Les mots de passe ne correspondent pas', path: ['confirmPassword'] });

type FormData = z.infer<typeof schema>;

export function ChangePasswordForm() {
  const methods = useForm<FormData>({ resolver: zodResolver(schema) });

  const onSubmit = async (data: FormData) => {
    try {
      await api.post(E.auth.changePassword, data);
      methods.reset();
      enqueueSnackbar('Mot de passe modifié', { variant: 'success' });
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      enqueueSnackbar(axiosErr.response?.data?.message ?? 'Erreur', { variant: 'error' });
    }
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} noValidate>
        <Box display="flex" flexDirection="column" gap={2}>
          <RHFTextField name="currentPassword" label="Mot de passe actuel" type="password" />
          <RHFTextField name="newPassword" label="Nouveau mot de passe" type="password" />
          <RHFTextField name="confirmPassword" label="Confirmer le nouveau mot de passe" type="password" />
        </Box>
        <FormActions onCancel={() => methods.reset()} submitLabel="Changer le mot de passe" isLoading={methods.formState.isSubmitting} />
      </form>
    </FormProvider>
  );
}
