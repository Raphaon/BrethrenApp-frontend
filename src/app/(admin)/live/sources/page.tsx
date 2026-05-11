'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Alert, Box, Button, Chip, IconButton, MenuItem, Stack, TextField, Typography, Paper,
} from '@mui/material';
import { Plus, Pencil, Trash2, Star } from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { ErrorState } from '@/components/ui/ErrorState';
import { FormDrawer } from '@/components/forms/FormDrawer';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import type { LiveChannel, LiveProvider } from '@/types/live.types';

const PROVIDERS: { value: LiveProvider; label: string; hint: string }[] = [
  { value: 'YOUTUBE',      label: 'YouTube Live',  hint: 'URL de la chaîne ou de la vidéo' },
  { value: 'VIMEO',        label: 'Vimeo',         hint: 'URL ou identifiant vidéo Vimeo' },
  { value: 'FACEBOOK',     label: 'Facebook Live', hint: 'URL de la page ou de la vidéo' },
  { value: 'CUSTOM_EMBED', label: 'Embed custom',  hint: 'Code iframe personnalisé' },
  { value: 'OTHER',        label: 'Autre',         hint: 'URL de flux ou embed' },
];

const channelSchema = z.object({
  name:       z.string().min(2, 'Nom requis').max(120),
  provider:   z.string().min(1, 'Provider requis'),
  streamUrl:  z.string().optional(),
  externalId: z.string().optional(),
  embedCode:  z.string().optional(),
  isDefault:  z.boolean().default(false),
});
type FormValues = z.infer<typeof channelSchema>;

function ChannelForm({ channel, onSuccess }: { channel?: LiveChannel; onSuccess: () => void }) {
  const qc = useQueryClient();
  const { register, handleSubmit, control, watch, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(channelSchema),
    defaultValues: {
      name:       channel?.name       ?? '',
      provider:   channel?.provider   ?? '',
      streamUrl:  channel?.streamUrl  ?? '',
      externalId: channel?.externalId ?? '',
      embedCode:  channel?.embedCode  ?? '',
      isDefault:  channel?.isDefault  ?? false,
    },
  });

  const provider = watch('provider') as LiveProvider | '';
  const hint = PROVIDERS.find(p => p.value === provider)?.hint ?? '';

  const mutation = useMutation({
    mutationFn: (v: FormValues) => channel
      ? api.patch(E.live.channel(channel.id), v)
      : api.post(E.live.channels, v),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.live.channels() });
      onSuccess();
    },
  });

  return (
    <Box component="form" onSubmit={handleSubmit(v => mutation.mutate(v))}>
      <Stack spacing={2}>
        {mutation.isError && (
          <Alert severity="error">
            {(mutation.error as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Erreur'}
          </Alert>
        )}
        <TextField label="Nom de la source" required fullWidth {...register('name')} error={!!errors.name} helperText={errors.name?.message} />

        <Controller name="provider" control={control} render={({ field }) => (
          <TextField select label="Provider" required fullWidth {...field} error={!!errors.provider} helperText={errors.provider?.message}>
            {PROVIDERS.map(p => <MenuItem key={p.value} value={p.value}>{p.label}</MenuItem>)}
          </TextField>
        )} />

        {provider === 'CUSTOM_EMBED' ? (
          <TextField label="Code embed (iframe)" fullWidth multiline rows={4} {...register('embedCode')}
            helperText="Collez le code <iframe> fourni par votre plateforme" />
        ) : (
          <TextField label="URL du flux" fullWidth {...register('streamUrl')}
            helperText={hint || 'URL complète de la diffusion'} />
        )}

        <TextField label="Identifiant externe (optionnel)" fullWidth {...register('externalId')}
          helperText="ID vidéo YouTube, Vimeo, etc." />

        <Controller name="isDefault" control={control} render={({ field }) => (
          <TextField select label="Source par défaut ?" fullWidth value={field.value ? 'oui' : 'non'}
            onChange={e => field.onChange(e.target.value === 'oui')}>
            <MenuItem value="oui">Oui — utiliser par défaut</MenuItem>
            <MenuItem value="non">Non</MenuItem>
          </TextField>
        )} />

        <Button type="submit" variant="contained" fullWidth size="large" disabled={isSubmitting || mutation.isPending}>
          {channel ? 'Mettre à jour' : 'Créer la source'}
        </Button>
      </Stack>
    </Box>
  );
}

export default function LiveSourcesPage() {
  const qc = useQueryClient();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<LiveChannel | undefined>();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.live.channels(),
    queryFn: () => api.get<{ data: LiveChannel[] }>(E.live.channels).then(r => r.data.data),
  });

  const deleteChannel = useMutation({
    mutationFn: (id: string) => api.delete(E.live.channel(id)),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.live.channels() }),
  });

  if (isError) return <ErrorState onRetry={refetch} />;

  return (
    <Box>
      <PageHeader
        title="Sources de diffusion"
        subtitle="Configurez vos chaînes YouTube, Vimeo, Facebook ou embed custom"
        actions={
          <Button variant="contained" startIcon={<Plus size={16} />} onClick={() => { setEditing(undefined); setDrawerOpen(true); }}>
            Nouvelle source
          </Button>
        }
      />

      {!data?.length && !isLoading ? (
        <Alert severity="info" sx={{ borderRadius: 2 }}>
          Aucune source configurée. Ajoutez votre première source de diffusion pour commencer à planifier vos cultes en ligne.
        </Alert>
      ) : (
        <SectionCard title={`${data?.length ?? 0} source(s) configurée(s)`}>
          <Stack spacing={2}>
            {(data ?? []).map(channel => (
              <Paper key={channel.id} variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                <Stack direction="row" alignItems="flex-start" justifyContent="space-between">
                  <Stack spacing={0.5} flex={1} minWidth={0}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography fontWeight={700}>{channel.name}</Typography>
                      {channel.isDefault && <Chip label="Défaut" size="small" color="primary" icon={<Star size={12} />} />}
                      <Chip label={PROVIDERS.find(p => p.value === channel.provider)?.label ?? channel.provider} size="small" variant="outlined" />
                    </Stack>
                    {channel.streamUrl && (
                      <Typography variant="caption" color="text.secondary" noWrap sx={{ maxWidth: 400 }}>
                        {channel.streamUrl}
                      </Typography>
                    )}
                    {channel.embedCode && (
                      <Typography variant="caption" color="text.secondary">Code embed configuré</Typography>
                    )}
                    <Typography variant="caption" color="text.secondary">
                      {(channel._count?.services ?? 0)} service(s) lié(s)
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={1}>
                    <IconButton size="small" onClick={() => { setEditing(channel); setDrawerOpen(true); }}>
                      <Pencil size={15} />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => deleteChannel.mutate(channel.id)}>
                      <Trash2 size={15} />
                    </IconButton>
                  </Stack>
                </Stack>
              </Paper>
            ))}
          </Stack>
        </SectionCard>
      )}

      <FormDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title={editing ? 'Modifier la source' : 'Nouvelle source'}>
        <ChannelForm channel={editing} onSuccess={() => { setDrawerOpen(false); refetch(); }} />
      </FormDrawer>
    </Box>
  );
}
