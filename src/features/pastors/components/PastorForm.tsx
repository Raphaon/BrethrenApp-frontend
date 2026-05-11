'use client';

import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box, Alert, Chip, Divider, Typography } from '@mui/material';
import { RHFTextField } from '@/components/forms/RHFTextField';
import { RHFSelectField } from '@/components/forms/RHFSelectField';
import { RHFEntitySelect } from '@/components/forms/RHFEntitySelect';
import { FormActions } from '@/components/forms/FormActions';
import { useCreatePastor } from '../hooks/useCreatePastor';
import { useUpdatePastor } from '../hooks/useUpdatePastor';
import { Pastor } from '@/types/pastor.types';
import { PastorStatus } from '@/types/enums';
import { useMembersForSelect } from '@/hooks/select/useMembersForSelect';
import { useAssembliesForSelect } from '@/hooks/select/useAssembliesForSelect';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

const STATUS_OPTIONS = [
  { value: PastorStatus.ACTIVE, label: 'Actif' },
  { value: PastorStatus.INACTIVE, label: 'Inactif' },
];

const createSchema = z.object({
  memberId: z.string().uuid('Membre requis'),
  title: z.string().optional(),
  ordainedAt: z.string().optional().nullable(),
  assemblyId: z.string().uuid().optional().nullable(),
  status: z.nativeEnum(PastorStatus).default(PastorStatus.ACTIVE),
});

const updateSchema = createSchema.omit({ memberId: true }).partial();

interface Props { pastor?: Pastor; onSuccess: () => void; onCancel: () => void }

function fmt(d?: string | null) {
  if (!d) return null;
  try { return format(new Date(d), 'dd MMMM yyyy', { locale: fr }); } catch { return null; }
}

export function PastorForm({ pastor, onSuccess, onCancel }: Props) {
  const isEdit = !!pastor;
  const create = useCreatePastor();
  const update = useUpdatePastor(pastor?.id ?? '');
  const { data: members = [], isLoading: loadingMembers } = useMembersForSelect();
  const { data: assemblies = [], isLoading: loadingAssemblies } = useAssembliesForSelect();

  const methods = useForm({
    resolver: zodResolver(isEdit ? updateSchema : createSchema),
    defaultValues: pastor
      ? {
          title: pastor.title ?? '',
          ordainedAt: pastor.ordainedAt ? pastor.ordainedAt.slice(0, 10) : '',
          assemblyId: pastor.assemblyId ?? null,
          status: pastor.status,
        }
      : { memberId: '', title: '', status: PastorStatus.ACTIVE, assemblyId: null },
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

          {/* Édition : rappel du membre lié (non modifiable) */}
          {isEdit && pastor.member && (
            <Alert severity="info" sx={{ py: 0.5 }}>
              <Typography variant="body2">
                <strong>Membre :</strong> {pastor.member.firstName} {pastor.member.lastName}
                {' '}<Chip label={pastor.member.matricule} size="small" sx={{ ml: 0.5 }} />
              </Typography>
            </Alert>
          )}

          {/* Création : sélection du membre */}
          {!isEdit && (
            <RHFEntitySelect
              name="memberId"
              label="Membre"
              options={members}
              loading={loadingMembers}
              helperText="Non modifiable après création"
            />
          )}

          <Divider><Typography variant="caption" color="text.secondary">Informations pastorales</Typography></Divider>

          <RHFTextField name="title" label="Titre" placeholder="ex: Révérend, Pasteur Principal, Ancien…" />

          <RHFTextField name="ordainedAt" label="Date d'ordination" type="date" />

          {/* Affichage des données calculées (lecture seule) */}
          {isEdit && (pastor.yearsService != null || pastor.retirementDate) && (
            <Box display="flex" gap={1} flexWrap="wrap">
              {pastor.yearsService != null && (
                <Chip size="small" label={`${pastor.yearsService} ans de service`} color="primary" variant="outlined" />
              )}
              {pastor.yearsRemaining != null && (
                <Chip size="small" label={`${pastor.yearsRemaining} ans avant retraite`} variant="outlined" />
              )}
              {pastor.retirementDate && (
                <Chip size="small" label={`Retraite : ${fmt(pastor.retirementDate)}`} variant="outlined" />
              )}
            </Box>
          )}

          <Divider><Typography variant="caption" color="text.secondary">Affectation</Typography></Divider>

          <RHFEntitySelect
            name="assemblyId"
            label="Assemblée"
            options={assemblies}
            loading={loadingAssemblies}
            clearable
            helperText={isEdit && pastor.assembly?.district ? `District : ${pastor.assembly.district.name}${pastor.assembly.district.region ? ` — ${pastor.assembly.district.region.name}` : ''}` : undefined}
          />

          <RHFSelectField name="status" label="Statut" options={STATUS_OPTIONS} />

        </Box>
        <FormActions
          onCancel={onCancel}
          submitLabel={isEdit ? 'Mettre à jour' : 'Créer le pasteur'}
          isLoading={create.isPending || update.isPending}
        />
      </form>
    </FormProvider>
  );
}
