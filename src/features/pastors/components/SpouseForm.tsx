'use client';

import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box } from '@mui/material';
import { RHFTextField } from '@/components/forms/RHFTextField';
import { FormActions } from '@/components/forms/FormActions';
import { useMutation } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { PastorSpouse } from '@/types/pastor.types';

const schema = z.object({
  firstName: z.string().min(1, 'Prénom requis'),
  lastName: z.string().min(1, 'Nom requis'),
  birthDate: z.string().optional().nullable(),
  phone: z.string().optional().nullable(),
  email: z.string().email('Email invalide').optional().nullable().or(z.literal('')),
  profession: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

type FormData = z.infer<typeof schema>;

interface Props {
  pastorId: string;
  spouse: PastorSpouse | null;
  onSuccess: () => void;
  onCancel: () => void;
}

export function SpouseForm({ pastorId, spouse, onSuccess, onCancel }: Props) {
  const mutation = useMutation({
    mutationFn: (data: FormData) => api.put(E.pastors.spouse(pastorId), data),
  });

  const methods = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: spouse
      ? {
          firstName: spouse.firstName,
          lastName: spouse.lastName,
          birthDate: spouse.birthDate ?? '',
          phone: spouse.phone ?? '',
          email: spouse.email ?? '',
          profession: spouse.profession ?? '',
          notes: spouse.notes ?? '',
        }
      : { firstName: '', lastName: '', birthDate: '', phone: '', email: '', profession: '', notes: '' },
  });

  const onSubmit = async (data: FormData) => {
    const payload = { ...data, email: data.email || null, birthDate: data.birthDate || null };
    await mutation.mutateAsync(payload);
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
          <RHFTextField name="birthDate" label="Date de naissance" type="date" />
          <RHFTextField name="phone" label="Téléphone" />
          <RHFTextField name="email" label="Email" type="email" />
          <RHFTextField name="profession" label="Profession" />
          <RHFTextField name="notes" label="Notes" multiline rows={3} />
        </Box>
        <FormActions
          onCancel={onCancel}
          submitLabel={spouse ? 'Mettre à jour' : 'Enregistrer'}
          isLoading={mutation.isPending}
        />
      </form>
    </FormProvider>
  );
}
