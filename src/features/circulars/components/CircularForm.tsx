'use client';

import { useForm, FormProvider, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box } from '@mui/material';
import { RHFTextField } from '@/components/forms/RHFTextField';
import { RHFSelectField } from '@/components/forms/RHFSelectField';
import { RHFEntitySelect } from '@/components/forms/RHFEntitySelect';
import { FileAttachmentUpload } from '@/components/forms/FileAttachmentUpload';
import { FormActions } from '@/components/forms/FormActions';
import { useCreateCircular } from '../hooks/useCreateCircular';
import { useUpdateCircular } from '../hooks/useUpdateCircular';
import { Circular } from '@/types/publication.types';
import { CircularLevel } from '@/types/enums';
import { LEVEL_LABELS } from '@/lib/labels';
import { useRegionsForSelect } from '@/hooks/select/useRegionsForSelect';
import { useDistrictsForSelect } from '@/hooks/select/useDistrictsForSelect';

const schema = z.object({
  title: z.string().min(3, 'Titre requis'),
  content: z.string().min(10, 'Contenu requis'),
  level: z.nativeEnum(CircularLevel),
  regionId: z.string().uuid().optional().nullable(),
  districtId: z.string().uuid().optional().nullable(),
  attachments: z.array(z.string()).optional(),
});

interface Props { circular?: Circular; onSuccess: () => void; onCancel: () => void }

function TerritorySelectors() {
  const level = useWatch({ name: 'level' });
  const regionId = useWatch({ name: 'regionId' });
  const { data: regions = [], isLoading: loadingRegions } = useRegionsForSelect();
  const { data: districts = [], isLoading: loadingDistricts } = useDistrictsForSelect(regionId || null);

  if (level === CircularLevel.NATIONAL) return null;

  return (
    <>
      <RHFEntitySelect name="regionId" label="Région" options={regions} loading={loadingRegions} clearable />
      {level === CircularLevel.DISTRICT && (
        <RHFEntitySelect name="districtId" label="District" options={districts} loading={loadingDistricts} clearable />
      )}
    </>
  );
}

export function CircularForm({ circular, onSuccess, onCancel }: Props) {
  const isEdit = !!circular;
  const create = useCreateCircular();
  const update = useUpdateCircular(circular?.id ?? '');

  const methods = useForm({
    resolver: zodResolver(isEdit ? schema.pick({ title: true, content: true, attachments: true }).partial() : schema),
    defaultValues: circular
      ? { title: circular.title, content: circular.content, attachments: (circular as any).attachments ?? [] }
      : { title: '', content: '', level: CircularLevel.NATIONAL, regionId: null, districtId: null, attachments: [] },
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
          <RHFTextField name="title" label="Titre" />
          <RHFTextField name="content" label="Contenu" multiline rows={8} />
          {!isEdit && (
            <>
              <RHFSelectField name="level" label="Niveau de diffusion" options={Object.values(CircularLevel).map((v) => ({ value: v, label: LEVEL_LABELS[v] ?? v }))} />
              <TerritorySelectors />
            </>
          )}
          <FileAttachmentUpload
            name="attachments"
            label="Pièces jointes (PDF, Word)"
            accept=".pdf,.doc,.docx"
            maxFiles={5}
          />
        </Box>
        <FormActions onCancel={onCancel} submitLabel={isEdit ? 'Mettre à jour' : 'Créer'} isLoading={create.isPending || update.isPending} />
      </form>
    </FormProvider>
  );
}
