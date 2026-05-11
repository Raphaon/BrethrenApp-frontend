'use client';

import { useForm, FormProvider, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box } from '@mui/material';
import { RHFTextField } from '@/components/forms/RHFTextField';
import { RHFSelectField } from '@/components/forms/RHFSelectField';
import { RHFEntitySelect } from '@/components/forms/RHFEntitySelect';
import { FormActions } from '@/components/forms/FormActions';
import { useCreateAssignment } from '../hooks/useCreateAssignment';
import { AssignmentEntityType } from '@/types/enums';
import { usePastorsForSelect } from '@/hooks/select/usePastorsForSelect';
import { useRegionsForSelect } from '@/hooks/select/useRegionsForSelect';
import { useDistrictsForSelect } from '@/hooks/select/useDistrictsForSelect';
import { useAssembliesForSelect } from '@/hooks/select/useAssembliesForSelect';

const schema = z.object({
  pastorId: z.string().uuid('Pasteur requis'),
  entityType: z.nativeEnum(AssignmentEntityType),
  assemblyId: z.string().uuid().optional().nullable(),
  districtId: z.string().uuid().optional().nullable(),
  regionId: z.string().uuid().optional().nullable(),
  role: z.enum(['PASTEUR_PRINCIPAL', 'PASTEUR_ASSISTANT', 'PASTEUR_STAGIAIRE', 'ADMINISTRATEUR_REGIONAL', 'AUTRE']).optional(),
  startDate: z.string().min(1, 'Date de début requise'),
  endDate: z.string().optional().nullable(),
  notes: z.string().optional(),
});

interface Props { onSuccess: () => void; onCancel: () => void }

function AssignmentFormFields() {
  const entityType = useWatch({ name: 'entityType' });
  const regionId = useWatch({ name: 'regionId' });
  const districtId = useWatch({ name: 'districtId' });

  const { data: pastors = [], isLoading: loadingPastors } = usePastorsForSelect();
  const { data: regions = [], isLoading: loadingRegions } = useRegionsForSelect();
  const { data: districts = [], isLoading: loadingDistricts } = useDistrictsForSelect(regionId || null);
  const { data: assemblies = [], isLoading: loadingAssemblies } = useAssembliesForSelect(districtId || null, regionId || null);

  return (
    <Box display="flex" flexDirection="column" gap={2}>
      <RHFEntitySelect name="pastorId" label="Pasteur" options={pastors} loading={loadingPastors} />
      <RHFSelectField
        name="entityType"
        label="Type d'affectation"
        options={Object.values(AssignmentEntityType).map((v) => ({ value: v, label: v }))}
      />
      {entityType === AssignmentEntityType.REGION || entityType === AssignmentEntityType.DISTRICT || entityType === AssignmentEntityType.ASSEMBLY ? (
        <RHFEntitySelect name="regionId" label="Région" options={regions} loading={loadingRegions} clearable />
      ) : null}
      {entityType === AssignmentEntityType.DISTRICT || entityType === AssignmentEntityType.ASSEMBLY ? (
        <RHFEntitySelect name="districtId" label="District" options={districts} loading={loadingDistricts} clearable />
      ) : null}
      {entityType === AssignmentEntityType.ASSEMBLY ? (
        <RHFEntitySelect name="assemblyId" label="Assemblée" options={assemblies} loading={loadingAssemblies} clearable />
      ) : null}
      <RHFSelectField
        name="role"
        label="Rôle"
        options={[
          { value: 'PASTEUR_PRINCIPAL', label: 'Pasteur principal' },
          { value: 'PASTEUR_ASSISTANT', label: 'Pasteur assistant' },
          { value: 'PASTEUR_STAGIAIRE', label: 'Pasteur stagiaire' },
          { value: 'ADMINISTRATEUR_REGIONAL', label: 'Administrateur régional' },
          { value: 'AUTRE', label: 'Autre' },
        ]}
      />
      <RHFTextField name="startDate" label="Date de début" type="date" />
      <RHFTextField name="endDate" label="Date de fin (optionnel)" type="date" />
      <RHFTextField name="notes" label="Notes" multiline rows={3} />
    </Box>
  );
}

export function AssignmentForm({ onSuccess, onCancel }: Props) {
  const create = useCreateAssignment();
  const methods = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      pastorId: '',
      entityType: AssignmentEntityType.ASSEMBLY,
      regionId: null,
      districtId: null,
      assemblyId: null,
      startDate: new Date().toISOString().split('T')[0],
    },
  });

  const onSubmit = async (data: unknown) => {
    await create.mutateAsync(data as Parameters<typeof create.mutateAsync>[0]);
    onSuccess();
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} noValidate>
        <AssignmentFormFields />
        <FormActions onCancel={onCancel} submitLabel="Créer l'affectation" isLoading={create.isPending} />
      </form>
    </FormProvider>
  );
}
