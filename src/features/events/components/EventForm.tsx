'use client';

import { useForm, FormProvider, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box } from '@mui/material';
import { RHFTextField } from '@/components/forms/RHFTextField';
import { RHFSelectField } from '@/components/forms/RHFSelectField';
import { RHFEntitySelect } from '@/components/forms/RHFEntitySelect';
import { RHFSwitch } from '@/components/forms/RHFSwitch';
import { FormActions } from '@/components/forms/FormActions';
import { useCreateEvent } from '../hooks/useCreateEvent';
import { EventLevel } from '@/types/enums';
import { LEVEL_LABELS } from '@/lib/labels';
import { useRegionsForSelect } from '@/hooks/select/useRegionsForSelect';
import { useDistrictsForSelect } from '@/hooks/select/useDistrictsForSelect';
import { useAssembliesForSelect } from '@/hooks/select/useAssembliesForSelect';

const schema = z.object({
  title: z.string().min(3, 'Titre requis'),
  description: z.string().optional(),
  startDate: z.string().min(1, 'Date de début requise'),
  endDate: z.string().optional().nullable(),
  location: z.string().optional(),
  level: z.nativeEnum(EventLevel),
  regionId: z.string().uuid().optional().nullable(),
  districtId: z.string().uuid().optional().nullable(),
  assemblyId: z.string().uuid().optional().nullable(),
  isPublic: z.boolean().default(true),
  maxAttendees: z.preprocess((v) => (v === '' || v === undefined || v === null ? null : Number(v)), z.number().int().positive().optional().nullable()),
});

function TerritorySelectors() {
  const level = useWatch({ name: 'level' });
  const regionId = useWatch({ name: 'regionId' });
  const districtId = useWatch({ name: 'districtId' });

  const { data: regions = [], isLoading: loadingRegions } = useRegionsForSelect();
  const { data: districts = [], isLoading: loadingDistricts } = useDistrictsForSelect(regionId || null);
  const { data: assemblies = [], isLoading: loadingAssemblies } = useAssembliesForSelect(districtId || null, regionId || null);

  if (level === EventLevel.NATIONAL) return null;

  return (
    <>
      <RHFEntitySelect name="regionId" label="Région" options={regions} loading={loadingRegions} clearable />
      {(level === EventLevel.DISTRICT || level === EventLevel.ASSEMBLY) && (
        <RHFEntitySelect name="districtId" label="District" options={districts} loading={loadingDistricts} clearable />
      )}
      {level === EventLevel.ASSEMBLY && (
        <RHFEntitySelect name="assemblyId" label="Assemblée" options={assemblies} loading={loadingAssemblies} clearable />
      )}
    </>
  );
}

interface Props { onSuccess: () => void; onCancel: () => void; defaultStartDate?: string }

export function EventForm({ onSuccess, onCancel, defaultStartDate }: Props) {
  const create = useCreateEvent();
  const methods = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: '',
      description: '',
      startDate: defaultStartDate ?? '',
      level: EventLevel.ASSEMBLY,
      regionId: null,
      districtId: null,
      assemblyId: null,
      isPublic: true,
    },
  });

  const onSubmit = async (data: unknown) => {
    await create.mutateAsync(data as Parameters<typeof create.mutateAsync>[0]);
    onSuccess();
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} noValidate>
        <Box display="flex" flexDirection="column" gap={2}>
          <RHFTextField name="title" label="Titre de l'événement" />
          <RHFTextField name="description" label="Description" multiline rows={4} />
          <RHFSelectField name="level" label="Niveau" options={Object.values(EventLevel).map((v) => ({ value: v, label: LEVEL_LABELS[v] ?? v }))} />
          <TerritorySelectors />
          <Box display="flex" gap={2}>
            <RHFTextField name="startDate" label="Date de début" type="datetime-local" />
            <RHFTextField name="endDate" label="Date de fin" type="datetime-local" />
          </Box>
          <RHFTextField name="location" label="Lieu" />
          <RHFTextField name="maxAttendees" label="Nombre max de participants" type="number" />
          <RHFSwitch name="isPublic" label="Événement public" />
        </Box>
        <FormActions onCancel={onCancel} submitLabel="Créer l'événement" isLoading={create.isPending} />
      </form>
    </FormProvider>
  );
}
