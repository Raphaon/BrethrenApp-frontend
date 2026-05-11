'use client';

import { useForm, FormProvider, useFormContext, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box, Alert } from '@mui/material';
import { RHFTextField } from '@/components/forms/RHFTextField';
import { RHFEntitySelect } from '@/components/forms/RHFEntitySelect';
import { FormActions } from '@/components/forms/FormActions';
import { useRequestTransfer } from '../hooks/useRequestTransfer';
import { useMembersForSelect } from '@/hooks/select/useMembersForSelect';
import { useAssembliesForSelect } from '@/hooks/select/useAssembliesForSelect';
import { useMember } from '@/features/members/hooks/useMember';

const schema = z.object({
  memberId: z.string().uuid('Membre requis'),
  toAssemblyId: z.string().uuid('Assemblée de destination requise'),
  reason: z.string().min(5, 'Motif requis'),
  notes: z.string().optional(),
});

function AssemblySelect() {
  const { control } = useFormContext();
  const memberId = useWatch({ control, name: 'memberId' }) as string;
  const toAssemblyId = useWatch({ control, name: 'toAssemblyId' }) as string;

  const { data: member } = useMember(memberId);
  const currentAssemblyId = member?.assemblyId ?? null;

  const { data: assemblies = [], isLoading } = useAssembliesForSelect();
  const filteredAssemblies = assemblies.filter((a) => a.id !== currentAssemblyId);

  const isSameAssembly = !!toAssemblyId && toAssemblyId === currentAssemblyId;

  return (
    <>
      {member && (
        <Alert severity="info" sx={{ py: 0.5 }}>
          Assemblée actuelle : <strong>{member.assembly?.name ?? '—'}</strong>
        </Alert>
      )}
      <RHFEntitySelect
        name="toAssemblyId"
        label="Assemblée de destination"
        options={filteredAssemblies}
        loading={isLoading}
        disabled={!memberId}
        helperText={!memberId ? 'Sélectionnez un membre d\'abord' : undefined}
      />
      {isSameAssembly && (
        <Alert severity="error">
          Le membre appartient déjà à cette assemblée. Choisissez une assemblée différente.
        </Alert>
      )}
    </>
  );
}

interface Props { onSuccess: () => void; onCancel: () => void }

export function TransferForm({ onSuccess, onCancel }: Props) {
  const request = useRequestTransfer();
  const { data: members = [], isLoading: loadingMembers } = useMembersForSelect();

  const methods = useForm({
    resolver: zodResolver(schema),
    defaultValues: { memberId: '', toAssemblyId: '', reason: '', notes: '' },
  });

  const onSubmit = async (data: unknown) => {
    await request.mutateAsync(data as Parameters<typeof request.mutateAsync>[0]);
    onSuccess();
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} noValidate>
        <Box display="flex" flexDirection="column" gap={2}>
          <RHFEntitySelect
            name="memberId"
            label="Membre à transférer"
            options={members}
            loading={loadingMembers}
          />
          <AssemblySelect />
          <RHFTextField name="reason" label="Motif du transfert" multiline rows={3} />
          <RHFTextField name="notes" label="Notes complémentaires" multiline rows={2} />
        </Box>
        <FormActions onCancel={onCancel} submitLabel="Demander le transfert" isLoading={request.isPending} />
      </form>
    </FormProvider>
  );
}
