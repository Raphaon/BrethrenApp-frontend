'use client';

import { Controller, FormProvider, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box, FormControlLabel, Switch } from '@mui/material';
import { RHFTextField } from '@/components/forms/RHFTextField';
import { RHFSelectField } from '@/components/forms/RHFSelectField';
import { RHFEntitySelect } from '@/components/forms/RHFEntitySelect';
import { FormActions } from '@/components/forms/FormActions';
import { LEVEL_LABELS } from '@/lib/labels';
import { useRegionsForSelect } from '@/hooks/select/useRegionsForSelect';
import { useDistrictsForSelect } from '@/hooks/select/useDistrictsForSelect';
import { useAssembliesForSelect } from '@/hooks/select/useAssembliesForSelect';
import { AnnouncementLevel, NewsPostType } from '@/types/enums';
import { NewsPost } from '@/types/publication.types';
import { useCreateNewsPost } from '../hooks/useCreateNewsPost';
import { useUpdateNewsPost } from '../hooks/useUpdateNewsPost';
import { NewsMediaUpload } from './NewsMediaUpload';

const mediaSchema = z.object({
  url: z.string().min(1),
  type: z.enum(['IMAGE', 'VIDEO']),
  assetId: z.string().uuid().optional().nullable(),
  caption: z.string().optional().nullable(),
  thumbnailUrl: z.string().optional().nullable(),
});

const baseSchema = z.object({
  title: z.string().min(3, 'Titre requis'),
  content: z.string().optional().nullable(),
  type: z.nativeEnum(NewsPostType),
  level: z.nativeEnum(AnnouncementLevel),
  regionId: z.string().uuid().optional().nullable(),
  districtId: z.string().uuid().optional().nullable(),
  assemblyId: z.string().uuid().optional().nullable(),
  media: z.array(mediaSchema),
  allowComments: z.boolean(),
  featured: z.boolean(),
});

const createSchema = baseSchema.superRefine((data, ctx) => {
  if (!data.content?.trim() && data.media.length === 0) {
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'Ajoutez un texte, une image ou une video', path: ['content'] });
  }
});

const editSchema = baseSchema.omit({ level: true, regionId: true, districtId: true, assemblyId: true });

interface Props {
  post?: NewsPost;
  onSuccess: () => void;
  onCancel: () => void;
}

const NEWS_TYPE_LABELS: Record<NewsPostType, string> = {
  [NewsPostType.NEWS]: 'Actualite',
  [NewsPostType.HIGHLIGHT]: 'Moment fort',
  [NewsPostType.MESSAGE]: 'Message',
  [NewsPostType.TESTIMONY]: 'Temoignage',
  [NewsPostType.EVENT_RECAP]: "Retour d'evenement",
};

const WEB_LEVELS = [
  AnnouncementLevel.NATIONAL,
  AnnouncementLevel.REGIONAL,
  AnnouncementLevel.DISTRICT,
  AnnouncementLevel.ASSEMBLY,
];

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
      {level === AnnouncementLevel.REGIONAL && (
        <RHFEntitySelect name="regionId" label="Region concernee" options={regions} loading={loadingRegions} clearable />
      )}
      {level === AnnouncementLevel.DISTRICT && (
        <RHFEntitySelect name="districtId" label="District concerne" options={districts} loading={loadingDistricts} clearable />
      )}
      {level === AnnouncementLevel.ASSEMBLY && (
        <RHFEntitySelect name="assemblyId" label="Assemblee concernee" options={assemblies} loading={loadingAssemblies} clearable />
      )}
    </>
  );
}

export function NewsForm({ post, onSuccess, onCancel }: Props) {
  const isEdit = Boolean(post);
  const create = useCreateNewsPost();
  const update = useUpdateNewsPost(post?.id ?? '');

  const methods = useForm({
    resolver: zodResolver(isEdit ? editSchema : createSchema),
    defaultValues: post
      ? {
          title: post.title,
          content: post.content ?? '',
          type: post.type,
          media: post.media ?? [],
          allowComments: post.allowComments,
          featured: post.featured,
        }
      : {
          title: '',
          content: '',
          type: NewsPostType.NEWS,
          level: AnnouncementLevel.ASSEMBLY,
          regionId: null,
          districtId: null,
          assemblyId: null,
          media: [],
          allowComments: true,
          featured: false,
        },
  });

  const onSubmit = async (data: unknown) => {
    if (isEdit) {
      await update.mutateAsync(data as Parameters<typeof update.mutateAsync>[0]);
    } else {
      await create.mutateAsync(data as Parameters<typeof create.mutateAsync>[0]);
    }
    onSuccess();
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} noValidate>
        <Box display="flex" flexDirection="column" gap={2}>
          <RHFTextField name="title" label="Titre de l'actualite" />
          <RHFSelectField
            name="type"
            label="Type de publication"
            options={Object.values(NewsPostType).map((value) => ({ value, label: NEWS_TYPE_LABELS[value] }))}
          />
          <RHFTextField name="content" label="Texte visible par les membres" multiline rows={6} />
          <NewsMediaUpload name="media" />

          {!isEdit && (
            <>
              <RHFSelectField
                name="level"
                label="Audience"
                options={WEB_LEVELS.map((value) => ({ value, label: LEVEL_LABELS[value] ?? value }))}
              />
              <TerritorySelectors />
            </>
          )}

          <Controller
            name="allowComments"
            control={methods.control}
            render={({ field }) => (
              <FormControlLabel
                control={<Switch checked={field.value} onChange={(event) => field.onChange(event.target.checked)} />}
                label="Autoriser les commentaires"
              />
            )}
          />
          <Controller
            name="featured"
            control={methods.control}
            render={({ field }) => (
              <FormControlLabel
                control={<Switch checked={field.value} onChange={(event) => field.onChange(event.target.checked)} />}
                label="Mettre en avant dans le fil"
              />
            )}
          />
        </Box>
        <FormActions onCancel={onCancel} submitLabel={isEdit ? 'Mettre a jour' : 'Creer le brouillon'} isLoading={create.isPending || update.isPending} />
      </form>
    </FormProvider>
  );
}
