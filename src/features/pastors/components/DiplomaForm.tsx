'use client';

import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box } from '@mui/material';
import { RHFTextField } from '@/components/forms/RHFTextField';
import { RHFSelectField } from '@/components/forms/RHFSelectField';
import { FormActions } from '@/components/forms/FormActions';
import { useMutation } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

const DIPLOMA_OPTIONS = [
  { value: 'BACCALAUREAT', label: 'Baccalauréat' },
  { value: 'LICENCE', label: 'Licence' },
  { value: 'MASTER', label: 'Master' },
  { value: 'DOCTORAT', label: 'Doctorat' },
  { value: 'DIPLOME_THEOLOGIE', label: 'Diplôme de Théologie' },
  { value: 'CERTIFICAT_THEOLOGIE', label: 'Certificat de Théologie' },
  { value: 'AUTRE', label: 'Autre' },
];

const schema = z.object({
  type: z.enum(['BACCALAUREAT', 'LICENCE', 'MASTER', 'DOCTORAT', 'DIPLOME_THEOLOGIE', 'CERTIFICAT_THEOLOGIE', 'AUTRE']),
  title: z.string().min(1, 'Intitulé requis'),
  institution: z.string().optional().nullable(),
  year: z.preprocess((v) => (v === '' || v === null || v === undefined ? null : Number(v)), z.number().int().min(1900).max(2100).optional().nullable()),
  notes: z.string().optional().nullable(),
});

type FormData = z.infer<typeof schema>;

interface Props {
  pastorId: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export function DiplomaForm({ pastorId, onSuccess, onCancel }: Props) {
  const mutation = useMutation({
    mutationFn: (data: FormData) => api.post(E.pastors.diplomas(pastorId), data),
  });

  const methods = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { type: 'BACCALAUREAT', title: '', institution: '', year: undefined, notes: '' },
  });

  const onSubmit = async (data: FormData) => {
    await mutation.mutateAsync({
      ...data,
      institution: data.institution || null,
      notes: data.notes || null,
    });
    onSuccess();
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} noValidate>
        <Box display="flex" flexDirection="column" gap={2}>
          <RHFSelectField name="type" label="Type de diplôme" options={DIPLOMA_OPTIONS} />
          <RHFTextField name="title" label="Intitulé du diplôme" required />
          <RHFTextField name="institution" label="Établissement" />
          <RHFTextField name="year" label="Année d'obtention" type="number" />
          <RHFTextField name="notes" label="Notes" multiline rows={2} />
        </Box>
        <FormActions onCancel={onCancel} submitLabel="Ajouter" isLoading={mutation.isPending} />
      </form>
    </FormProvider>
  );
}
