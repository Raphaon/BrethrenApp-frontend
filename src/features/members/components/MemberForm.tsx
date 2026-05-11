'use client';

import { useState } from 'react';
import { useForm, FormProvider, useFormContext, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box, Autocomplete, TextField, CircularProgress } from '@mui/material';
import { RHFTextField } from '@/components/forms/RHFTextField';
import { RHFSelectField } from '@/components/forms/RHFSelectField';
import { RHFEntitySelect } from '@/components/forms/RHFEntitySelect';
import { PhotoUpload } from '@/components/forms/PhotoUpload';
import { FormActions } from '@/components/forms/FormActions';
import { useCreateMember } from '../hooks/useCreateMember';
import { useUpdateMember } from '../hooks/useUpdateMember';
import { Member } from '@/types/member.types';
import { Gender, MaritalStatus, MemberStatus } from '@/types/enums';
import { MARITAL_STATUS_LABELS, MEMBER_STATUS_LABELS } from '@/lib/labels';
import { useRegionsForSelect } from '@/hooks/select/useRegionsForSelect';
import { useDistrictsForSelect } from '@/hooks/select/useDistrictsForSelect';
import { useAssembliesForSelect } from '@/hooks/select/useAssembliesForSelect';

const createSchema = z.object({
  firstName: z.string().min(2, 'Prénom requis'),
  lastName: z.string().min(2, 'Nom requis'),
  gender: z.nativeEnum(Gender),
  assemblyId: z.string().uuid('Assemblée requise'),
  phone: z.string().optional(),
  email: z.string().email('Email invalide').optional().or(z.literal('')),
  address: z.string().optional(),
  photo: z.string().optional().nullable(),
  birthDate: z.string().optional().nullable(),
  profession: z.string().optional(),
  maritalStatus: z.nativeEnum(MaritalStatus).optional(),
  status: z.nativeEnum(MemberStatus).default(MemberStatus.ACTIVE),
});

const updateSchema = createSchema.omit({ assemblyId: true }).partial();

interface CascadingAssemblySelectProps {
  disabled?: boolean;
}

function CascadingAssemblySelect({ disabled }: CascadingAssemblySelectProps) {
  const { control, setValue } = useFormContext();
  const [regionId, setRegionId] = useState<string | null>(null);
  const [districtId, setDistrictId] = useState<string | null>(null);

  const { data: regions = [], isLoading: loadingRegions } = useRegionsForSelect();
  const { data: districts = [], isLoading: loadingDistricts } = useDistrictsForSelect(regionId);
  const { data: assemblies = [], isLoading: loadingAssemblies } = useAssembliesForSelect(districtId, regionId);

  return (
    <>
      <Autocomplete
        options={regions}
        getOptionLabel={(o) => o.name}
        isOptionEqualToValue={(a, b) => a.id === b.id}
        value={regions.find((r) => r.id === regionId) ?? null}
        onChange={(_, val) => {
          setRegionId(val?.id ?? null);
          setDistrictId(null);
          setValue('assemblyId', '');
        }}
        loading={loadingRegions}
        disabled={disabled}
        noOptionsText="Aucune région"
        renderInput={(params) => (
          <TextField
            {...params}
            label="Région"
            InputProps={{
              ...params.InputProps,
              endAdornment: <>{loadingRegions && <CircularProgress size={16} />}{params.InputProps.endAdornment}</>,
            }}
          />
        )}
      />
      <Autocomplete
        options={districts}
        getOptionLabel={(o) => o.name}
        isOptionEqualToValue={(a, b) => a.id === b.id}
        value={districts.find((d) => d.id === districtId) ?? null}
        onChange={(_, val) => {
          setDistrictId(val?.id ?? null);
          setValue('assemblyId', '');
        }}
        loading={loadingDistricts}
        disabled={disabled || !regionId}
        noOptionsText="Aucun district"
        renderInput={(params) => (
          <TextField
            {...params}
            label="District"
            helperText={!regionId ? 'Sélectionnez une région d\'abord' : undefined}
            InputProps={{
              ...params.InputProps,
              endAdornment: <>{loadingDistricts && <CircularProgress size={16} />}{params.InputProps.endAdornment}</>,
            }}
          />
        )}
      />
      <Controller
        name="assemblyId"
        control={control}
        render={({ field, fieldState }) => (
          <Autocomplete
            options={assemblies}
            getOptionLabel={(opt) =>
              typeof opt === 'string' ? (assemblies.find((o) => o.id === opt)?.name ?? opt) : opt.name
            }
            isOptionEqualToValue={(a, b) => a.id === b.id}
            value={assemblies.find((a) => a.id === field.value) ?? null}
            onChange={(_, val) => field.onChange(val?.id ?? '')}
            loading={loadingAssemblies}
            disabled={disabled || !districtId}
            noOptionsText="Aucune assemblée"
            renderInput={(params) => (
              <TextField
                {...params}
                label="Assemblée *"
                error={!!fieldState.error}
                helperText={fieldState.error?.message ?? (!districtId ? 'Sélectionnez un district d\'abord' : 'Requis à la création')}
                InputProps={{
                  ...params.InputProps,
                  endAdornment: <>{loadingAssemblies && <CircularProgress size={16} />}{params.InputProps.endAdornment}</>,
                }}
              />
            )}
          />
        )}
      />
    </>
  );
}

interface Props { member?: Member; onSuccess: () => void; onCancel: () => void; }

export function MemberForm({ member, onSuccess, onCancel }: Props) {
  const isEdit = !!member;
  const create = useCreateMember();
  const update = useUpdateMember(member?.id ?? '');

  const methods = useForm({
    resolver: zodResolver(isEdit ? updateSchema : createSchema),
    defaultValues: member
      ? {
          firstName: member.firstName,
          lastName: member.lastName,
          gender: member.gender,
          phone: member.phone ?? '',
          email: member.email ?? '',
          address: member.address ?? '',
          photo: member.photo,
          profession: member.profession ?? '',
          maritalStatus: member.maritalStatus ?? undefined,
          status: member.status,
        }
      : { status: MemberStatus.ACTIVE, photo: null, assemblyId: '' },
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
          <PhotoUpload name="photo" label="Photo du membre" />
          <RHFTextField name="firstName" label="Prénom" />
          <RHFTextField name="lastName" label="Nom" />
          <RHFSelectField name="gender" label="Genre" options={[{ value: 'MALE', label: 'Homme' }, { value: 'FEMALE', label: 'Femme' }]} />
          {!isEdit && <CascadingAssemblySelect />}
          <RHFTextField name="birthDate" label="Date de naissance" type="date" />
          <RHFTextField name="phone" label="Téléphone" />
          <RHFTextField name="email" label="Email" type="email" />
          <RHFTextField name="address" label="Adresse" />
          <RHFTextField name="profession" label="Profession" />
          <RHFSelectField name="maritalStatus" label="Situation matrimoniale" options={Object.values(MaritalStatus).map((s) => ({ value: s, label: MARITAL_STATUS_LABELS[s] ?? s }))} />
          <RHFSelectField name="status" label="Statut" options={Object.values(MemberStatus).map((s) => ({ value: s, label: MEMBER_STATUS_LABELS[s] ?? s }))} />
        </Box>
        <FormActions onCancel={onCancel} submitLabel={isEdit ? 'Mettre à jour' : 'Créer'} isLoading={create.isPending || update.isPending} />
      </form>
    </FormProvider>
  );
}
