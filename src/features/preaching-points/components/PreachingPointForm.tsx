'use client';

import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box } from '@mui/material';
import { RHFTextField } from '@/components/forms/RHFTextField';
import { RHFEntitySelect } from '@/components/forms/RHFEntitySelect';
import { FormActions } from '@/components/forms/FormActions';
import { useCreatePreachingPoint } from '../hooks/useCreatePreachingPoint';
import { useUpdatePreachingPoint } from '../hooks/useUpdatePreachingPoint';
import { PreachingPoint } from '@/types/geography.types';
import { useAssembliesForSelect } from '@/hooks/select/useAssembliesForSelect';
import { useMembersForSelect } from '@/hooks/select/useMembersForSelect';
import { useWatch } from 'react-hook-form';

const createSchema = z.object({
  name: z.string().min(2, 'Nom requis'),
  assemblyId: z.string().uuid('Assemblée requise'),
  address: z.string().optional(),
  phone: z.string().optional(),
  leaderId: z.string().uuid().optional().nullable(),
  latitude: z.coerce.number().optional().nullable(),
  longitude: z.coerce.number().optional().nullable(),
});

const updateSchema = createSchema.omit({ assemblyId: true }).partial().extend({ name: z.string().min(2) });

interface Props { point?: PreachingPoint; onSuccess: () => void; onCancel: () => void }

function PreachingPointFormInner({ isEdit }: { isEdit: boolean }) {
  const assemblyId = useWatch({ name: 'assemblyId' });
  const { data: assemblies = [], isLoading: loadingAssemblies } = useAssembliesForSelect();
  const { data: members = [], isLoading: loadingMembers } = useMembersForSelect(assemblyId || null);

  return (
    <Box display="flex" flexDirection="column" gap={2}>
      <RHFTextField name="name" label="Nom du point de prêche" />
      {!isEdit && (
        <RHFEntitySelect
          name="assemblyId"
          label="Assemblée"
          options={assemblies}
          loading={loadingAssemblies}
          helperText="Non modifiable après création"
        />
      )}
      <RHFEntitySelect
        name="leaderId"
        label="Responsable (optionnel)"
        options={members}
        loading={loadingMembers}
        clearable
      />
      <RHFTextField name="address" label="Adresse" />
      <RHFTextField name="phone" label="Téléphone" />
      <Box display="flex" gap={2}>
        <RHFTextField name="latitude" label="Latitude" type="number" />
        <RHFTextField name="longitude" label="Longitude" type="number" />
      </Box>
    </Box>
  );
}

export function PreachingPointForm({ point, onSuccess, onCancel }: Props) {
  const isEdit = !!point;
  const create = useCreatePreachingPoint();
  const update = useUpdatePreachingPoint(point?.id ?? '');

  const methods = useForm({
    resolver: zodResolver(isEdit ? updateSchema : createSchema),
    defaultValues: point
      ? { name: point.name, address: point.address ?? '', phone: point.phone ?? '', leaderId: point.leaderId ?? null }
      : { name: '', assemblyId: '', address: '', phone: '', leaderId: null },
  });

  const onSubmit = async (data: unknown) => {
    if (isEdit) { await update.mutateAsync(data as Parameters<typeof update.mutateAsync>[0]); }
    else { await create.mutateAsync(data as Parameters<typeof create.mutateAsync>[0]); }
    onSuccess();
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} noValidate>
        <PreachingPointFormInner isEdit={isEdit} />
        <FormActions onCancel={onCancel} submitLabel={isEdit ? 'Mettre à jour' : 'Créer'} isLoading={create.isPending || update.isPending} />
      </form>
    </FormProvider>
  );
}
