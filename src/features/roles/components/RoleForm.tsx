'use client';

import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box } from '@mui/material';
import { RHFTextField } from '@/components/forms/RHFTextField';
import { FormActions } from '@/components/forms/FormActions';
import { useCreateRole } from '../hooks/useCreateRole';
import { useUpdateRole } from '../hooks/useUpdateRole';
import { Role } from '@/types/auth.types';

const schema = z.object({
  name: z.string().min(2, 'Identifiant requis').regex(/^[a-z_]+$/, 'Lettres minuscules et _ uniquement'),
  displayName: z.string().min(2, 'Nom affiché requis'),
  description: z.string().optional(),
  level: z.coerce.number().int().min(1).max(100),
});

interface Props { role?: Role; onSuccess: () => void; onCancel: () => void }

export function RoleForm({ role, onSuccess, onCancel }: Props) {
  const isEdit = !!role;
  const create = useCreateRole();
  const update = useUpdateRole(role?.id ?? '');

  const methods = useForm({
    resolver: zodResolver(isEdit ? schema.omit({ name: true }) : schema),
    defaultValues: role
      ? { displayName: role.displayName, description: role.description ?? '', level: role.level }
      : { name: '', displayName: '', description: '', level: 10 },
  });

  const onSubmit = async (data: unknown) => {
    if (isEdit) { await update.mutateAsync(data as Parameters<typeof update.mutateAsync>[0]); }
    else { await create.mutateAsync(data as Parameters<typeof create.mutateAsync>[0]); }
    onSuccess();
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} noValidate>
        <Box display="flex" flexDirection="column" gap={2}>
          {!isEdit && <RHFTextField name="name" label="Identifiant (ex: regional_leader)" helperText="Lettres minuscules et _ uniquement — non modifiable" />}
          <RHFTextField name="displayName" label="Nom affiché" />
          <RHFTextField name="description" label="Description" multiline rows={3} />
          <RHFTextField name="level" label="Niveau (1 = plus haut)" type="number" />
        </Box>
        <FormActions onCancel={onCancel} submitLabel={isEdit ? 'Mettre à jour' : 'Créer'} isLoading={create.isPending || update.isPending} />
      </form>
    </FormProvider>
  );
}
