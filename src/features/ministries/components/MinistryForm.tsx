'use client';

import { useForm, FormProvider, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box } from '@mui/material';
import { RHFTextField } from '@/components/forms/RHFTextField';
import { RHFSelectField } from '@/components/forms/RHFSelectField';
import { RHFEntitySelect } from '@/components/forms/RHFEntitySelect';
import { FormActions } from '@/components/forms/FormActions';
import { useCreateMinistry } from '../hooks/useCreateMinistry';
import { useUpdateMinistry } from '../hooks/useUpdateMinistry';
import { Ministry } from '@/types/ministry.types';
import { MinistryType, EntityStatus } from '@/types/enums';
import { ENTITY_STATUS_LABELS } from '@/lib/labels';
import { useAssembliesForSelect } from '@/hooks/select/useAssembliesForSelect';
import { useMembersForSelect } from '@/hooks/select/useMembersForSelect';

const createSchema = z.object({
  name: z.string().min(2, 'Nom requis'),
  assemblyId: z.string().uuid('Assemblée requise'),
  description: z.string().optional(),
  type: z.nativeEnum(MinistryType).optional(),
  leaderId: z.string().uuid().optional().nullable(),
});

const updateSchema = createSchema.omit({ assemblyId: true }).partial().extend({ name: z.string().min(2), status: z.nativeEnum(EntityStatus).optional() });

interface Props { ministry?: Ministry; onSuccess: () => void; onCancel: () => void }

function MinistryFormFields({ isEdit, ministry }: { isEdit: boolean; ministry?: Ministry }) {
  const assemblyId = useWatch({ name: 'assemblyId' });
  const effectiveAssemblyId = isEdit ? (ministry?.assemblyId ?? null) : (assemblyId || null);
  const { data: assemblies = [], isLoading: loadingAssemblies } = useAssembliesForSelect();
  const { data: members = [], isLoading: loadingMembers } = useMembersForSelect(effectiveAssemblyId);

  return (
    <Box display="flex" flexDirection="column" gap={2}>
      <RHFTextField name="name" label="Nom du ministère" />
      {!isEdit && (
        <RHFEntitySelect
          name="assemblyId"
          label="Assemblée"
          options={assemblies}
          loading={loadingAssemblies}
          helperText="Non modifiable après création"
        />
      )}
      <RHFTextField name="description" label="Description" multiline rows={3} />
      <RHFSelectField name="type" label="Type" options={Object.values(MinistryType).map((v) => ({ value: v, label: v }))} />
      <RHFEntitySelect
        name="leaderId"
        label="Responsable (optionnel)"
        options={members}
        loading={loadingMembers}
        clearable
      />
      {isEdit && <RHFSelectField name="status" label="Statut" options={Object.values(EntityStatus).map((v) => ({ value: v, label: ENTITY_STATUS_LABELS[v] ?? v }))} />}
    </Box>
  );
}

export function MinistryForm({ ministry, onSuccess, onCancel }: Props) {
  const isEdit = !!ministry;
  const create = useCreateMinistry();
  const update = useUpdateMinistry(ministry?.id ?? '');

  const methods = useForm({
    resolver: zodResolver(isEdit ? updateSchema : createSchema),
    defaultValues: ministry
      ? { name: ministry.name, description: ministry.description ?? '', type: ministry.type ?? undefined, status: ministry.status, leaderId: null }
      : { name: '', assemblyId: '', description: '', leaderId: null },
  });

  const onSubmit = async (data: unknown) => {
    if (isEdit) { await update.mutateAsync(data as Parameters<typeof update.mutateAsync>[0]); }
    else { await create.mutateAsync(data as Parameters<typeof create.mutateAsync>[0]); }
    onSuccess();
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} noValidate>
        <MinistryFormFields isEdit={isEdit} ministry={ministry} />
        <FormActions onCancel={onCancel} submitLabel={isEdit ? 'Mettre à jour' : 'Créer'} isLoading={create.isPending || update.isPending} />
      </form>
    </FormProvider>
  );
}
