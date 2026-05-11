'use client';

import { useForm, FormProvider, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box } from '@mui/material';
import { RHFTextField } from '@/components/forms/RHFTextField';
import { RHFSelectField } from '@/components/forms/RHFSelectField';
import { RHFEntitySelect } from '@/components/forms/RHFEntitySelect';
import { FormActions } from '@/components/forms/FormActions';
import { useCreateAnnouncement } from '../hooks/useCreateAnnouncement';
import { useUpdateAnnouncement } from '../hooks/useUpdateAnnouncement';
import { Announcement } from '@/types/publication.types';
import { AnnouncementLevel } from '@/types/enums';
import { LEVEL_LABELS } from '@/lib/labels';
import { useRegionsForSelect } from '@/hooks/select/useRegionsForSelect';
import { useDistrictsForSelect } from '@/hooks/select/useDistrictsForSelect';
import { useAssembliesForSelect } from '@/hooks/select/useAssembliesForSelect';

const schema = z.object({
  title: z.string().min(3, 'Titre requis'),
  content: z.string().min(10, 'Contenu requis'),
  level: z.nativeEnum(AnnouncementLevel),
  regionId: z.string().uuid().optional().nullable(),
  districtId: z.string().uuid().optional().nullable(),
  assemblyId: z.string().uuid().optional().nullable(),
  expiresAt: z.string().optional().nullable(),
  scheduledAt: z.string().optional().nullable(),
});

interface Props { announcement?: Announcement; onSuccess: () => void; onCancel: () => void }

function TerritorySelectors() {
  const level = useWatch({ name: 'level' });
  const regionId = useWatch({ name: 'regionId' });
  const districtId = useWatch({ name: 'districtId' });

  const { data: regions = [], isLoading: loadingRegions } = useRegionsForSelect();
  const { data: districts = [], isLoading: loadingDistricts } = useDistrictsForSelect(regionId || null);
  const { data: assemblies = [], isLoading: loadingAssemblies } = useAssembliesForSelect(districtId || null, regionId || null);

  if (level === AnnouncementLevel.NATIONAL) return null;

  return (
    <>
      <RHFEntitySelect name="regionId" label="Région" options={regions} loading={loadingRegions} clearable />
      {(level === AnnouncementLevel.DISTRICT || level === AnnouncementLevel.ASSEMBLY) && (
        <RHFEntitySelect name="districtId" label="District" options={districts} loading={loadingDistricts} clearable />
      )}
      {level === AnnouncementLevel.ASSEMBLY && (
        <RHFEntitySelect name="assemblyId" label="Assemblée" options={assemblies} loading={loadingAssemblies} clearable />
      )}
    </>
  );
}

export function AnnouncementForm({ announcement, onSuccess, onCancel }: Props) {
  const isEdit = !!announcement;
  const create = useCreateAnnouncement();
  const update = useUpdateAnnouncement(announcement?.id ?? '');

  const methods = useForm({
    resolver: zodResolver(isEdit ? schema.pick({ title: true, content: true }).partial() : schema),
    defaultValues: announcement
      ? { title: announcement.title, content: announcement.content, expiresAt: '', scheduledAt: '' }
      : { title: '', content: '', level: AnnouncementLevel.NATIONAL, regionId: null, districtId: null, assemblyId: null, expiresAt: '', scheduledAt: '' },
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
          <RHFTextField name="content" label="Contenu" multiline rows={6} />
          {!isEdit && (
            <>
              <RHFSelectField
                name="level"
                label="Niveau de diffusion"
                options={Object.values(AnnouncementLevel).map((v) => ({ value: v, label: LEVEL_LABELS[v] ?? v }))}
              />
              <TerritorySelectors />
            </>
          )}
          <RHFTextField name="scheduledAt" label="Programmer la publication (optionnel)" type="datetime-local" />
          <RHFTextField name="expiresAt" label="Date d'expiration (optionnel)" type="date" />
        </Box>
        <FormActions onCancel={onCancel} submitLabel={isEdit ? 'Mettre à jour' : 'Créer'} isLoading={create.isPending || update.isPending} />
      </form>
    </FormProvider>
  );
}
