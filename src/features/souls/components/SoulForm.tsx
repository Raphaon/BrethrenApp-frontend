'use client';

import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box } from '@mui/material';
import { RHFTextField } from '@/components/forms/RHFTextField';
import { RHFSelectField } from '@/components/forms/RHFSelectField';
import { RHFEntitySelect } from '@/components/forms/RHFEntitySelect';
import { FormActions } from '@/components/forms/FormActions';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import type { Soul } from '@/types/soul.types';
import { useAssembliesForSelect } from '@/hooks/select/useAssembliesForSelect';

const schema = z.object({
  firstName:    z.string().min(1, 'Prénom requis'),
  lastName:     z.string().min(1, 'Nom requis'),
  gender:       z.enum(['MALE', 'FEMALE']),
  phone:        z.string().optional().nullable(),
  phone2:       z.string().optional().nullable(),
  email:        z.string().email('Email invalide').optional().nullable().or(z.literal('')),
  assemblyId:   z.string().uuid('Assemblée requise'),
  soulType:     z.enum(['NA', 'NC']).default('NA'),
  ageRange:     z.enum(['CHILD', 'TEEN', 'YOUNG_ADULT', 'ADULT', 'MIDDLE', 'SENIOR']).optional().nullable(),
  source:       z.enum(['WORD_OF_MOUTH', 'INVITED_BY_MEMBER', 'SOCIAL_MEDIA', 'EVENT', 'WALK_IN', 'OTHER']).optional().nullable(),
  language:     z.string().optional().nullable(),
  neighborhood: z.string().optional().nullable(),
  notes:        z.string().optional().nullable(),
});

type FormData = z.infer<typeof schema>;

const GENDER_OPTIONS   = [{ value: 'MALE', label: 'Masculin' }, { value: 'FEMALE', label: 'Féminin' }];
const TYPE_OPTIONS     = [{ value: 'NA', label: 'NA — Nouvelle Âme' }, { value: 'NC', label: 'NC — Nouveau Converti' }];
const AGE_RANGE_OPTIONS = [
  { value: 'CHILD',       label: 'Enfant (< 12 ans)' },
  { value: 'TEEN',        label: 'Adolescent (12–17)' },
  { value: 'YOUNG_ADULT', label: 'Jeune adulte (18–30)' },
  { value: 'ADULT',       label: 'Adulte (31–50)' },
  { value: 'MIDDLE',      label: 'Moyen âge (51–65)' },
  { value: 'SENIOR',      label: 'Sénior (> 65)' },
];
const SOURCE_OPTIONS = [
  { value: 'WORD_OF_MOUTH',    label: 'Bouche à oreille' },
  { value: 'INVITED_BY_MEMBER', label: 'Invité par un membre' },
  { value: 'SOCIAL_MEDIA',     label: 'Réseaux sociaux' },
  { value: 'EVENT',            label: 'Événement' },
  { value: 'WALK_IN',          label: 'Entrée spontanée' },
  { value: 'OTHER',            label: 'Autre' },
];

interface Props {
  soul?: Soul;
  onSuccess: () => void;
  onCancel: () => void;
}

export function SoulForm({ soul, onSuccess, onCancel }: Props) {
  const qc = useQueryClient();
  const isEdit = !!soul;
  const { data: assemblies = [], isLoading: loadingAssemblies } = useAssembliesForSelect();

  const create = useMutation({
    mutationFn: (data: FormData) => api.post(E.souls.create, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.souls.list() }),
  });

  const update = useMutation({
    mutationFn: (data: Partial<FormData>) => api.patch(E.souls.update(soul!.id), data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.souls.list() });
      qc.invalidateQueries({ queryKey: queryKeys.souls.detail(soul!.id) });
    },
  });

  const methods = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: soul
      ? {
          firstName:    soul.firstName,
          lastName:     soul.lastName,
          gender:       soul.gender,
          phone:        soul.phone ?? '',
          phone2:       soul.phone2 ?? '',
          email:        soul.email ?? '',
          assemblyId:   soul.assemblyId,
          soulType:     soul.soulType,
          ageRange:     soul.ageRange ?? null,
          source:       null,
          language:     soul.language ?? '',
          neighborhood: soul.neighborhood ?? '',
          notes:        soul.notes ?? '',
        }
      : {
          firstName: '', lastName: '', gender: 'MALE', phone: '', phone2: '', email: '',
          assemblyId: '', soulType: 'NA', ageRange: null, source: null,
          language: '', neighborhood: '', notes: '',
        },
  });

  const onSubmit = async (data: FormData) => {
    const clean = (v: string | null | undefined) => v || null;
    const payload = {
      ...data,
      email:        clean(data.email),
      phone:        clean(data.phone),
      phone2:       clean(data.phone2),
      language:     clean(data.language),
      neighborhood: clean(data.neighborhood),
      notes:        clean(data.notes),
    };
    if (isEdit) { await update.mutateAsync(payload); }
    else { await create.mutateAsync(payload); }
    onSuccess();
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} noValidate>
        <Box display="flex" flexDirection="column" gap={2}>
          <Box display="flex" gap={2}>
            <RHFTextField name="firstName" label="Prénom" required />
            <RHFTextField name="lastName" label="Nom" required />
          </Box>
          <Box display="flex" gap={2}>
            <RHFSelectField name="gender"   label="Genre"   options={GENDER_OPTIONS} />
            <RHFSelectField name="soulType" label="Type"    options={TYPE_OPTIONS} />
          </Box>
          <RHFEntitySelect
            name="assemblyId"
            label="Assemblée"
            options={assemblies}
            loading={loadingAssemblies}
          />
          <Box display="flex" gap={2}>
            <RHFTextField name="phone"  label="Téléphone principal" />
            <RHFTextField name="phone2" label="Téléphone secondaire" />
          </Box>
          <RHFTextField name="email" label="Email" type="email" />
          <Box display="flex" gap={2}>
            <RHFSelectField name="ageRange" label="Tranche d'âge" options={AGE_RANGE_OPTIONS} />
            <RHFSelectField name="source"   label="Source d'arrivée" options={SOURCE_OPTIONS} />
          </Box>
          <Box display="flex" gap={2}>
            <RHFTextField name="neighborhood" label="Quartier" />
            <RHFTextField name="language"     label="Langue" />
          </Box>
          <RHFTextField name="notes" label="Notes" multiline rows={3} />
        </Box>
        <FormActions
          onCancel={onCancel}
          submitLabel={isEdit ? 'Mettre à jour' : 'Enregistrer'}
          isLoading={create.isPending || update.isPending}
        />
      </form>
    </FormProvider>
  );
}
