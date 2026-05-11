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
import { NewVisitor } from '@/types/pastor.types';
import { useAssembliesForSelect } from '@/hooks/select/useAssembliesForSelect';

const schema = z.object({
  firstName: z.string().min(1, 'Prénom requis'),
  lastName: z.string().min(1, 'Nom requis'),
  gender: z.enum(['MALE', 'FEMALE']),
  phone: z.string().optional().nullable(),
  email: z.string().email().optional().nullable().or(z.literal('')),
  address: z.string().optional().nullable(),
  birthDate: z.string().optional().nullable(),
  firstVisitDate: z.string().optional().nullable(),
  assemblyId: z.string().uuid('Assemblée requise'),
  status: z.enum(['NEW', 'CONTACTED', 'FOLLOWING_UP', 'INTEGRATED', 'INACTIVE']).default('NEW'),
  notes: z.string().optional().nullable(),
});

type FormData = z.infer<typeof schema>;

const STATUS_OPTIONS = [
  { value: 'NEW', label: 'Nouveau' },
  { value: 'CONTACTED', label: 'Contacté' },
  { value: 'FOLLOWING_UP', label: 'En suivi' },
  { value: 'INTEGRATED', label: 'Intégré' },
  { value: 'INACTIVE', label: 'Inactif' },
];

interface Props {
  visitor?: NewVisitor;
  onSuccess: () => void;
  onCancel: () => void;
}

export function NewVisitorForm({ visitor, onSuccess, onCancel }: Props) {
  const qc = useQueryClient();
  const isEdit = !!visitor;
  const { data: assemblies = [], isLoading: loadingAssemblies } = useAssembliesForSelect();

  const create = useMutation({
    mutationFn: (data: FormData) => api.post(E.newVisitors.list, data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['newVisitors'] }),
  });

  const update = useMutation({
    mutationFn: (data: Partial<FormData>) => api.patch(E.newVisitors.detail(visitor!.id), data),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['newVisitors'] }),
  });

  const methods = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: visitor
      ? {
          firstName: visitor.firstName,
          lastName: visitor.lastName,
          gender: visitor.gender,
          phone: visitor.phone ?? '',
          email: visitor.email ?? '',
          address: visitor.address ?? '',
          birthDate: visitor.birthDate ?? '',
          firstVisitDate: visitor.firstVisitDate ?? '',
          assemblyId: visitor.assemblyId,
          status: visitor.status,
          notes: visitor.notes ?? '',
        }
      : {
          firstName: '', lastName: '', gender: 'MALE', phone: '', email: '',
          address: '', birthDate: '', firstVisitDate: '', assemblyId: '', status: 'NEW', notes: '',
        },
  });

  const onSubmit = async (data: FormData) => {
    const payload = {
      ...data,
      email: data.email || null,
      birthDate: data.birthDate || null,
      firstVisitDate: data.firstVisitDate || null,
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
          <RHFSelectField
            name="gender"
            label="Genre"
            options={[{ value: 'MALE', label: 'Masculin' }, { value: 'FEMALE', label: 'Féminin' }]}
          />
          <RHFTextField name="phone" label="Téléphone" />
          <RHFTextField name="email" label="Email" type="email" />
          <RHFTextField name="address" label="Adresse" />
          <RHFTextField name="birthDate" label="Date de naissance" type="date" />
          <RHFTextField name="firstVisitDate" label="Date de 1ère visite" type="date" />
          <RHFEntitySelect
            name="assemblyId"
            label="Assemblée"
            options={assemblies}
            loading={loadingAssemblies}
          />
          <RHFSelectField name="status" label="Statut" options={STATUS_OPTIONS} />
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
