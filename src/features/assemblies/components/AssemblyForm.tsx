'use client';

import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box } from '@mui/material';
import { RHFTextField } from '@/components/forms/RHFTextField';
import { RHFEntitySelect } from '@/components/forms/RHFEntitySelect';
import { FormActions } from '@/components/forms/FormActions';
import { useCreateAssembly } from '../hooks/useCreateAssembly';
import { useUpdateAssembly } from '../hooks/useUpdateAssembly';
import { Assembly } from '@/types/geography.types';
import { useDistrictsForSelect } from '@/hooks/select/useDistrictsForSelect';

const createSchema = z.object({
  name: z.string().min(2, 'Nom requis'),
  districtId: z.string().uuid('District requis'),
  code: z.string().optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email().optional().or(z.literal('')),
  latitude: z.coerce.number().optional().nullable(),
  longitude: z.coerce.number().optional().nullable(),
  foundedAt: z.string().optional().nullable(),
});

const updateSchema = createSchema.omit({ districtId: true }).partial().extend({ name: z.string().min(2) });

interface Props { assembly?: Assembly; onSuccess: () => void; onCancel: () => void }

export function AssemblyForm({ assembly, onSuccess, onCancel }: Props) {
  const isEdit = !!assembly;
  const create = useCreateAssembly();
  const update = useUpdateAssembly(assembly?.id ?? '');
  const { data: districts = [], isLoading: loadingDistricts } = useDistrictsForSelect();

  const methods = useForm({
    resolver: zodResolver(isEdit ? updateSchema : createSchema),
    defaultValues: assembly
      ? { name: assembly.name, code: assembly.code ?? '', address: assembly.address ?? '', phone: assembly.phone ?? '', email: assembly.email ?? '', latitude: assembly.latitude, longitude: assembly.longitude }
      : { name: '', districtId: '', code: '', address: '', phone: '', email: '' },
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
          <RHFTextField name="name" label="Nom de l'assemblée" />
          {!isEdit && (
            <RHFEntitySelect
              name="districtId"
              label="District"
              options={districts}
              loading={loadingDistricts}
              helperText="Non modifiable après création"
            />
          )}
          <RHFTextField name="code" label="Code" />
          <RHFTextField name="address" label="Adresse" />
          <RHFTextField name="phone" label="Téléphone" />
          <RHFTextField name="email" label="Email" type="email" />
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
