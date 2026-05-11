'use client';

import { useForm, FormProvider, useWatch, useFormContext } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box } from '@mui/material';
import { RHFTextField } from '@/components/forms/RHFTextField';
import { RHFEntitySelect } from '@/components/forms/RHFEntitySelect';
import { FormActions } from '@/components/forms/FormActions';
import { useCreateDistrict } from '../hooks/useCreateDistrict';
import { useUpdateDistrict } from '../hooks/useUpdateDistrict';
import { District } from '@/types/geography.types';
import { useRegionsForSelect } from '@/hooks/select/useRegionsForSelect';
import { useAssembliesForSelect } from '@/hooks/select/useAssembliesForSelect';

const createSchema = z.object({
  name: z.string().min(2, 'Nom requis'),
  regionId: z.string().uuid('Région requise'),
  code: z.string().optional(),
  description: z.string().optional(),
  latitude: z.coerce.number().optional().nullable(),
  longitude: z.coerce.number().optional().nullable(),
  hqAssemblyId: z.string().uuid().optional().nullable(),
});

const updateSchema = createSchema.omit({ regionId: true }).partial().extend({ name: z.string().min(2) });

function HqAssemblyField({ fallbackRegionId }: { fallbackRegionId?: string }) {
  const { control } = useFormContext();
  const watchedRegionId = useWatch({ control, name: 'regionId' }) as string | undefined;
  const regionId = watchedRegionId || fallbackRegionId || null;
  const { data: assemblies = [], isLoading } = useAssembliesForSelect(null, regionId);

  return (
    <RHFEntitySelect
      name="hqAssemblyId"
      label="Assemblée siège (optionnel)"
      options={assemblies}
      loading={isLoading}
      disabled={!regionId}
    />
  );
}

interface Props { district?: District; onSuccess: () => void; onCancel: () => void }

export function DistrictForm({ district, onSuccess, onCancel }: Props) {
  const isEdit = !!district;
  const create = useCreateDistrict();
  const update = useUpdateDistrict(district?.id ?? '');
  const { data: regions = [], isLoading: loadingRegions } = useRegionsForSelect();

  const methods = useForm({
    resolver: zodResolver(isEdit ? updateSchema : createSchema),
    defaultValues: district
      ? { name: district.name, code: district.code ?? '', description: district.description ?? '', latitude: district.latitude, longitude: district.longitude, hqAssemblyId: district.hqAssemblyId ?? null }
      : { name: '', regionId: '', code: '', description: '', hqAssemblyId: null },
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
          <RHFTextField name="name" label="Nom du district" />
          {!isEdit && (
            <RHFEntitySelect
              name="regionId"
              label="Région"
              options={regions}
              loading={loadingRegions}
              helperText="Non modifiable après création"
            />
          )}
          <HqAssemblyField fallbackRegionId={isEdit ? district?.regionId : undefined} />
          <RHFTextField name="code" label="Code (ex: D-001)" />
          <RHFTextField name="description" label="Description" multiline rows={3} />
          <Box display="flex" gap={2}>
            <RHFTextField name="latitude" label="Latitude" type="number" />
            <RHFTextField name="longitude" label="Longitude" type="number" />
          </Box>
        </Box>
        <FormActions onCancel={onCancel} submitLabel={isEdit ? 'Mettre à jour' : 'Créer'} isLoading={create.isPending || update.isPending} />
      </form>
    </FormProvider>
  );
}
