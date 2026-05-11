'use client';

import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box } from '@mui/material';
import { RHFTextField } from '@/components/forms/RHFTextField';
import { RHFSelectField } from '@/components/forms/RHFSelectField';
import { PhotoUpload } from '@/components/forms/PhotoUpload';
import { FormActions } from '@/components/forms/FormActions';
import { useCreateUser } from '../hooks/useCreateUser';
import { useUpdateUser } from '../hooks/useUpdateUser';
import { User } from '@/types/user.types';
import { UserStatus } from '@/types/enums';
import { USER_STATUS_LABELS } from '@/lib/labels';

const createSchema = z.object({
  email: z.string().email('Email invalide'),
  firstName: z.string().min(2, 'Prénom requis'),
  lastName: z.string().min(2, 'Nom requis'),
  password: z.string().min(8).regex(/[A-Z]/).regex(/[0-9]/),
  phone: z.string().optional(),
});

const updateSchema = z.object({
  firstName: z.string().min(2, 'Prénom requis').optional(),
  lastName: z.string().min(2, 'Nom requis').optional(),
  email: z.string().email('Email invalide').optional(),
  phone: z.string().optional(),
  avatar: z.string().optional().nullable(),
  status: z.nativeEnum(UserStatus).optional(),
});

const STATUS_OPTIONS = Object.values(UserStatus).map((s) => ({ value: s, label: USER_STATUS_LABELS[s] ?? s }));

interface Props {
  user?: User;
  onSuccess: () => void;
  onCancel: () => void;
}

export function UserForm({ user, onSuccess, onCancel }: Props) {
  const isEdit = !!user;
  const schema = isEdit ? updateSchema : createSchema;
  const methods = useForm({ resolver: zodResolver(schema), defaultValues: user ?? {} });
  const createUser = useCreateUser();
  const updateUser = useUpdateUser(user?.id ?? '');

  const onSubmit = async (data: unknown) => {
    if (isEdit) {
      await updateUser.mutateAsync(data as Parameters<typeof updateUser.mutateAsync>[0]);
    } else {
      await createUser.mutateAsync(data as Parameters<typeof createUser.mutateAsync>[0]);
    }
    onSuccess();
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} noValidate>
        <Box display="flex" flexDirection="column" gap={2}>
          <RHFTextField name="firstName" label="Prénom" />
          <RHFTextField name="lastName" label="Nom" />
          <RHFTextField name="email" label="Email" type="email" />
          {!isEdit && <RHFTextField name="password" label="Mot de passe" type="password" />}
          <RHFTextField name="phone" label="Téléphone" />
          {isEdit && (
            <>
              <PhotoUpload name="avatar" label="Photo de profil" />
              <RHFSelectField name="status" label="Statut" options={STATUS_OPTIONS} />
            </>
          )}
        </Box>
        <FormActions
          onCancel={onCancel}
          submitLabel={isEdit ? 'Mettre à jour' : 'Créer'}
          isLoading={createUser.isPending || updateUser.isPending}
        />
      </form>
    </FormProvider>
  );
}
