'use client';

import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box } from '@mui/material';
import { RHFTextField } from '@/components/forms/RHFTextField';
import { RHFSelectField } from '@/components/forms/RHFSelectField';
import { RHFEntitySelect } from '@/components/forms/RHFEntitySelect';
import { FormActions } from '@/components/forms/FormActions';
import { useCreateRegion } from '../hooks/useCreateRegion';
import { useUpdateRegion } from '../hooks/useUpdateRegion';
import { Region } from '@/types/geography.types';
import { useAssembliesForSelect } from '@/hooks/select/useAssembliesForSelect';

const schema = z.object({
  name: z.string().min(2, 'Nom requis'),
  code: z.string().optional(),
  description: z.string().optional(),
  latitude: z.coerce.number().optional().nullable(),
  longitude: z.coerce.number().optional().nullable(),
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
  hqAssemblyId: z.string().uuid().optional().nullable(),
});

type FormData = z.infer<typeof schema>;

interface Props { region?: Region; onSuccess: () => void; onCancel: () => void; }

export function RegionForm({ region, onSuccess, onCancel }: Props) {
  const isEdit = !!region;
  const create = useCreateRegion();
  const update = useUpdateRegion(region?.id ?? '');
  const { data: assemblies = [], isLoading: loadingAssemblies } = useAssembliesForSelect();

  const methods = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: region
      ? { name: region.name, code: region.code ?? '', description: region.description ?? '', latitude: region.latitude, longitude: region.longitude, status: region.status, hqAssemblyId: region.hqAssemblyId ?? null }
      : { status: 'ACTIVE', hqAssemblyId: null },
  });

  const onSubmit = async (data: FormData) => {
    if (isEdit) { await update.mutateAsync(data); } else { await create.mutateAsync(data); }
    onSuccess();
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} noValidate>
        <Box display="flex" flexDirection="column" gap={2}>
          <RHFTextField name="name" label="Nom de la région" />
          <RHFTextField name="code" label="Code (optionnel)" />
          <RHFTextField name="description" label="Description" multiline rows={2} />
          <RHFEntitySelect
            name="hqAssemblyId"
            label="Assemblée siège (optionnel)"
            options={assemblies}
            loading={loadingAssemblies}
          />
          <RHFTextField name="latitude" label="Latitude" type="number" />
          <RHFTextField name="longitude" label="Longitude" type="number" />
          <RHFSelectField name="status" label="Statut" options={[{ value: 'ACTIVE', label: 'Actif' }, { value: 'INACTIVE', label: 'Inactif' }]} />
        </Box>
        <FormActions onCancel={onCancel} submitLabel={isEdit ? 'Mettre à jour' : 'Créer'} isLoading={create.isPending || update.isPending} />
      </form>
    </FormProvider>
  );
}
