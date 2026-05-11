'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Alert, Box, Button, Checkbox, Divider, FormControlLabel, MenuItem, Stack, TextField, Typography,
} from '@mui/material';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import type { LiveService } from '@/types/live.types';

const schema = z.object({
  title:                  z.string().min(2, 'Titre requis').max(200),
  description:            z.string().max(1000).optional(),
  type:                   z.string().default('SUNDAY_SERVICE'),
  assemblyId:             z.string().min(1, 'Assemblée requise'),
  channelId:              z.string().optional(),
  visibility:             z.string().default('PUBLIC'),
  embedUrl:               z.string().optional(),
  provider:               z.string().optional(),
  scheduledStartAt:       z.string().optional(),
  scheduledEndAt:         z.string().optional(),
  allowChat:              z.boolean().default(true),
  allowPrayer:            z.boolean().default(true),
  allowDonations:         z.boolean().default(true),
  allowVisitorSignup:     z.boolean().default(true),
  allowSalvationDecision: z.boolean().default(true),
  language:               z.string().optional(),
  tags:                   z.string().optional(), // comma-separated
});
type FormValues = z.infer<typeof schema>;

const TYPE_OPTIONS = [
  { value: 'SUNDAY_SERVICE', label: 'Culte dominical' },
  { value: 'PRAYER',         label: 'Réunion de prière' },
  { value: 'CONFERENCE',     label: 'Conférence' },
  { value: 'SEMINAR',        label: 'Séminaire' },
  { value: 'YOUTH',          label: 'Jeunesse' },
  { value: 'SPECIAL',        label: 'Live spécial' },
  { value: 'OTHER',          label: 'Autre' },
];

const VISIBILITY_OPTIONS = [
  { value: 'PUBLIC',        label: 'Public (tout le monde)' },
  { value: 'MEMBERS_ONLY',  label: 'Membres seulement' },
  { value: 'ASSEMBLY_ONLY', label: 'Assemblée seulement' },
  { value: 'PRIVATE',       label: 'Privé' },
];

const PROVIDER_OPTIONS = [
  { value: '',             label: 'Sélectionner (optionnel)' },
  { value: 'YOUTUBE',      label: 'YouTube' },
  { value: 'VIMEO',        label: 'Vimeo' },
  { value: 'FACEBOOK',     label: 'Facebook Live' },
  { value: 'CUSTOM_EMBED', label: 'Embed personnalisé' },
  { value: 'OTHER',        label: 'Autre' },
];

interface Props { service?: LiveService; onSuccess: () => void; }

export function LiveServiceForm({ service, onSuccess }: Props) {
  const qc = useQueryClient();
  const isEdit = !!service;

  const { data: assemblies } = useQuery({
    queryKey: queryKeys.assemblies.list(),
    queryFn: () => api.get<{ data: Array<{ id: string; name: string }> }>(E.assemblies.list).then(r => r.data.data),
  });

  const { data: channels } = useQuery({
    queryKey: queryKeys.live.channels(),
    queryFn: () => api.get<{ data: Array<{ id: string; name: string; provider: string }> }>(E.live.channels).then(r => r.data.data),
  });

  const { register, handleSubmit, control, watch, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title:                  service?.title ?? '',
      description:            service?.description ?? '',
      type:                   service?.type ?? 'SUNDAY_SERVICE',
      assemblyId:             service?.assemblyId ?? '',
      channelId:              service?.channelId ?? '',
      visibility:             service?.visibility ?? 'PUBLIC',
      embedUrl:               service?.embedUrl ?? '',
      provider:               service?.provider ?? '',
      scheduledStartAt:       service?.scheduledStartAt?.slice(0, 16) ?? '',
      scheduledEndAt:         service?.scheduledEndAt?.slice(0, 16) ?? '',
      allowChat:              service?.allowChat ?? true,
      allowPrayer:            service?.allowPrayer ?? true,
      allowDonations:         service?.allowDonations ?? true,
      allowVisitorSignup:     service?.allowVisitorSignup ?? true,
      allowSalvationDecision: service?.allowSalvationDecision ?? true,
      language:               service?.language ?? '',
      tags:                   service?.tags?.join(', ') ?? '',
    },
  });

  const mutation = useMutation({
    mutationFn: (v: FormValues) => {
      const payload = {
        ...v,
        channelId:        v.channelId || undefined,
        provider:         v.provider || undefined,
        embedUrl:         v.embedUrl || undefined,
        scheduledStartAt: v.scheduledStartAt || undefined,
        scheduledEndAt:   v.scheduledEndAt || undefined,
        language:         v.language || undefined,
        tags:             v.tags ? v.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
      };
      return isEdit
        ? api.patch(E.live.service(service!.id), payload)
        : api.post(E.live.services, payload);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.live.services() });
      if (isEdit) qc.invalidateQueries({ queryKey: queryKeys.live.service(service!.id) });
      onSuccess();
    },
  });

  return (
    <Box component="form" onSubmit={handleSubmit(v => mutation.mutate(v))}>
      <Stack spacing={2.5}>
        {mutation.isError && (
          <Alert severity="error">
            {(mutation.error as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Erreur'}
          </Alert>
        )}

        <TextField label="Titre du culte *" fullWidth {...register('title')} error={!!errors.title} helperText={errors.title?.message} />
        <TextField label="Description" fullWidth multiline rows={2} {...register('description')} />

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <Controller name="type" control={control} render={({ field }) => (
            <TextField select label="Type" fullWidth {...field}>
              {TYPE_OPTIONS.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
            </TextField>
          )} />
          <Controller name="visibility" control={control} render={({ field }) => (
            <TextField select label="Visibilité" fullWidth {...field}>
              {VISIBILITY_OPTIONS.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
            </TextField>
          )} />
        </Stack>

        <Controller name="assemblyId" control={control} render={({ field }) => (
          <TextField select label="Assemblée *" fullWidth {...field} error={!!errors.assemblyId} helperText={errors.assemblyId?.message}>
            <MenuItem value="">Sélectionner</MenuItem>
            {(assemblies ?? []).map(a => <MenuItem key={a.id} value={a.id}>{a.name}</MenuItem>)}
          </TextField>
        )} />

        <Controller name="channelId" control={control} render={({ field }) => (
          <TextField select label="Source de diffusion" fullWidth {...field}>
            <MenuItem value="">Aucune (configurer l'URL manuellement)</MenuItem>
            {(channels ?? []).map(c => <MenuItem key={c.id} value={c.id}>{c.name} ({c.provider})</MenuItem>)}
          </TextField>
        )} />

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <Controller name="provider" control={control} render={({ field }) => (
            <TextField select label="Provider vidéo" fullWidth {...field}>
              {PROVIDER_OPTIONS.map(o => <MenuItem key={o.value} value={o.value}>{o.label}</MenuItem>)}
            </TextField>
          )} />
          <TextField label="URL embed / lien live" fullWidth {...register('embedUrl')} helperText="URL YouTube, Vimeo, etc." />
        </Stack>

        <Divider />
        <Typography variant="subtitle2" color="text.secondary">Planification</Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField label="Début" type="datetime-local" fullWidth InputLabelProps={{ shrink: true }} {...register('scheduledStartAt')} />
          <TextField label="Fin prévue" type="datetime-local" fullWidth InputLabelProps={{ shrink: true }} {...register('scheduledEndAt')} />
        </Stack>

        <Divider />
        <Typography variant="subtitle2" color="text.secondary">Fonctionnalités interactives</Typography>
        <Stack direction="row" flexWrap="wrap" gap={1}>
          <Controller name="allowChat"              control={control} render={({ field }) => <FormControlLabel control={<Checkbox checked={field.value} onChange={e => field.onChange(e.target.checked)} />} label="Chat" />} />
          <Controller name="allowPrayer"            control={control} render={({ field }) => <FormControlLabel control={<Checkbox checked={field.value} onChange={e => field.onChange(e.target.checked)} />} label="Prière" />} />
          <Controller name="allowDonations"         control={control} render={({ field }) => <FormControlLabel control={<Checkbox checked={field.value} onChange={e => field.onChange(e.target.checked)} />} label="Dons" />} />
          <Controller name="allowVisitorSignup"     control={control} render={({ field }) => <FormControlLabel control={<Checkbox checked={field.value} onChange={e => field.onChange(e.target.checked)} />} label="Nouveaux visiteurs" />} />
          <Controller name="allowSalvationDecision" control={control} render={({ field }) => <FormControlLabel control={<Checkbox checked={field.value} onChange={e => field.onChange(e.target.checked)} />} label="Décision spirituelle" />} />
        </Stack>

        <TextField label="Tags (séparés par virgule)" fullWidth {...register('tags')} helperText="Ex: prière, jeunesse, louange" />

        <Button type="submit" variant="contained" fullWidth size="large" disabled={isSubmitting || mutation.isPending}>
          {isEdit ? 'Mettre à jour' : 'Créer le live'}
        </Button>
      </Stack>
    </Box>
  );
}
