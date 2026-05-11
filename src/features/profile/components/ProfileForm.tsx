'use client';

import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useEffect } from 'react';
import { Box } from '@mui/material';
import { RHFTextField } from '@/components/forms/RHFTextField';
import { PhotoUpload } from '@/components/forms/PhotoUpload';
import { FormActions } from '@/components/forms/FormActions';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { enqueueSnackbar } from 'notistack';

const schema = z.object({
  firstName: z.string().min(2, 'Requis'),
  lastName: z.string().min(2, 'Requis'),
  phone: z.string().optional(),
  avatar: z.string().optional().nullable(),
});

type FormData = z.infer<typeof schema>;

export function ProfileForm() {
  const { user, setAuth, accessToken } = useAuthStore();

  const methods = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { firstName: user?.firstName ?? '', lastName: user?.lastName ?? '', phone: user?.phone ?? '', avatar: user?.avatar ?? '' },
  });

  useEffect(() => {
    if (user) {
      methods.reset({
        firstName: user.firstName ?? '',
        lastName: user.lastName ?? '',
        phone: user.phone ?? '',
        avatar: user.avatar ?? '',
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const onSubmit = async (data: FormData) => {
    try {
      await api.patch(E.users.me, data);
      const updated = await api.get(E.auth.me).then((r) => r.data.data);
      // Bust browser cache on avatar: append timestamp so <img> reloads
      if (updated?.avatar) {
        updated.avatar = `${updated.avatar}?t=${Date.now()}`;
      }
      setAuth(updated, accessToken!);
      enqueueSnackbar('Profil mis à jour', { variant: 'success' });
    } catch { enqueueSnackbar('Erreur lors de la mise à jour', { variant: 'error' }); }
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} noValidate>
        <Box display="flex" flexDirection="column" gap={2}>
          <RHFTextField name="firstName" label="Prénom" />
          <RHFTextField name="lastName" label="Nom" />
          <RHFTextField name="phone" label="Téléphone" />
          <PhotoUpload name="avatar" label="Photo de profil" />
        </Box>
        <FormActions onCancel={() => methods.reset()} submitLabel="Sauvegarder" isLoading={methods.formState.isSubmitting} />
      </form>
    </FormProvider>
  );
}
