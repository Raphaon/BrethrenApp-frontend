'use client';

import { useForm, FormProvider, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box } from '@mui/material';
import { RHFEntitySelect } from '@/components/forms/RHFEntitySelect';
import { RHFTextField } from '@/components/forms/RHFTextField';
import { FormActions } from '@/components/forms/FormActions';
import { useAssignRole } from '../hooks/useAssignRole';
import { useRolesForSelect } from '@/hooks/select/useRolesForSelect';
import { useRegionsForSelect } from '@/hooks/select/useRegionsForSelect';
import { useDistrictsForSelect } from '@/hooks/select/useDistrictsForSelect';
import { useAssembliesForSelect } from '@/hooks/select/useAssembliesForSelect';

const schema = z.object({
  roleId: z.string().uuid('Rôle requis'),
  regionId: z.string().uuid().optional().nullable(),
  districtId: z.string().uuid().optional().nullable(),
  assemblyId: z.string().uuid().optional().nullable(),
  ministryId: z.string().uuid().optional().nullable(),
  expiresAt: z.string().optional().nullable(),
});

interface Props { userId: string; onSuccess: () => void; onCancel: () => void }

function TerritoryFields() {
  const regionId = useWatch({ name: 'regionId' });
  const districtId = useWatch({ name: 'districtId' });
  const { data: regions = [], isLoading: lr } = useRegionsForSelect();
  const { data: districts = [], isLoading: ld } = useDistrictsForSelect(regionId || null);
  const { data: assemblies = [], isLoading: la } = useAssembliesForSelect(districtId || null, regionId || null);

  return (
    <>
      <RHFEntitySelect name="regionId" label="Région (optionnel)" options={regions} loading={lr} clearable />
      <RHFEntitySelect name="districtId" label="District (optionnel)" options={districts} loading={ld} clearable />
      <RHFEntitySelect name="assemblyId" label="Assemblée (optionnel)" options={assemblies} loading={la} clearable />
    </>
  );
}

export function AssignRoleForm({ userId, onSuccess, onCancel }: Props) {
  const assign = useAssignRole(userId);
  const { data: roles = [], isLoading: loadingRoles } = useRolesForSelect();

  const methods = useForm({
    resolver: zodResolver(schema),
    defaultValues: { roleId: '', regionId: null, districtId: null, assemblyId: null, ministryId: null, expiresAt: null },
  });

  const onSubmit = async (data: unknown) => {
    await assign.mutateAsync(data as Parameters<typeof assign.mutateAsync>[0]);
    onSuccess();
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} noValidate>
        <Box display="flex" flexDirection="column" gap={2}>
          <RHFEntitySelect name="roleId" label="Rôle" options={roles} loading={loadingRoles} />
          <TerritoryFields />
          <RHFTextField name="expiresAt" label="Date d'expiration (optionnel)" type="date" />
        </Box>
        <FormActions onCancel={onCancel} submitLabel="Assigner le rôle" isLoading={assign.isPending} />
      </form>
    </FormProvider>
  );
}
