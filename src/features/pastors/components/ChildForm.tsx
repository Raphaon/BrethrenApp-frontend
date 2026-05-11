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

const schema = z.object({
  firstName: z.string().min(1, 'Prénom requis'),
  lastName: z.string().min(1, 'Nom requis'),
  gender: z.enum(['MALE', 'FEMALE']),
  birthDate: z.string().optional().nullable(),
});

type FormData = z.infer<typeof schema>;

interface Props {
  pastorId: string;
  onSuccess: () => void;
  onCancel: () => void;
}

export function ChildForm({ pastorId, onSuccess, onCancel }: Props) {
  const mutation = useMutation({
    mutationFn: (data: FormData) => api.post(E.pastors.children(pastorId), data),
  });

  const methods = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { firstName: '', lastName: '', gender: 'MALE', birthDate: '' },
  });

  const onSubmit = async (data: FormData) => {
    await mutation.mutateAsync({ ...data, birthDate: data.birthDate || null });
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
            options={[
              { value: 'MALE', label: 'Masculin' },
              { value: 'FEMALE', label: 'Féminin' },
            ]}
          />
          <RHFTextField name="birthDate" label="Date de naissance" type="date" />
        </Box>
        <FormActions onCancel={onCancel} submitLabel="Ajouter" isLoading={mutation.isPending} />
      </form>
    </FormProvider>
  );
}
