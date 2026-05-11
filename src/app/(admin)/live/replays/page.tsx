'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Alert, Box, Button, Chip, Grid, MenuItem, Paper, Stack, TextField, Typography, IconButton,
} from '@mui/material';
import { Plus, Search, Trash2, Pencil, PlayCircle, Eye } from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { FormDrawer } from '@/components/forms/FormDrawer';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import type { MediaReplay, ReplayVisibility } from '@/types/live.types';

const VISIBILITY_LABELS: Record<ReplayVisibility, string> = {
  PUBLIC: 'Public', MEMBERS_ONLY: 'Membres', ASSEMBLY_ONLY: 'Assemblée', PRIVATE: 'Privé',
};
const VISIBILITY_COLOR: Record<ReplayVisibility, 'success' | 'info' | 'warning' | 'default'> = {
  PUBLIC: 'success', MEMBERS_ONLY: 'info', ASSEMBLY_ONLY: 'warning', PRIVATE: 'default',
};

const replaySchema = z.object({
  title:        z.string().min(2, 'Titre requis'),
  description:  z.string().optional(),
  videoUrl:     z.string().min(1, 'URL requise'),
  thumbnailUrl: z.string().optional(),
  provider:     z.string().optional(),
  preacher:     z.string().optional(),
  series:       z.string().optional(),
  visibility:   z.string().default('MEMBERS_ONLY'),
  tags:         z.string().optional(),
  verseRefs:    z.string().optional(),
});
type FormValues = z.infer<typeof replaySchema>;

function ReplayForm({ replay, onSuccess }: { replay?: MediaReplay; onSuccess: () => void }) {
  const qc = useQueryClient();
  const { register, handleSubmit, control, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(replaySchema),
    defaultValues: {
      title:        replay?.title        ?? '',
      description:  replay?.description  ?? '',
      videoUrl:     replay?.videoUrl     ?? '',
      thumbnailUrl: replay?.thumbnailUrl ?? '',
      provider:     replay?.provider     ?? '',
      preacher:     replay?.preacher     ?? '',
      series:       replay?.series       ?? '',
      visibility:   replay?.visibility   ?? 'MEMBERS_ONLY',
      tags:         replay?.tags?.join(', ') ?? '',
      verseRefs:    replay?.verseRefs?.join(', ') ?? '',
    },
  });

  const mutation = useMutation({
    mutationFn: (v: FormValues) => {
      const payload = {
        ...v,
        provider:  v.provider  || undefined,
        tags:      v.tags      ? v.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
        verseRefs: v.verseRefs ? v.verseRefs.split(',').map(t => t.trim()).filter(Boolean) : [],
      };
      return replay ? api.patch(E.live.replay(replay.id), payload) : api.post(E.live.replays, payload);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.live.replays() });
      onSuccess();
    },
  });

  return (
    <Box component="form" onSubmit={handleSubmit(v => mutation.mutate(v))}>
      <Stack spacing={2}>
        <TextField label="Titre *" fullWidth {...register('title')} error={!!errors.title} helperText={errors.title?.message} />
        <TextField label="URL de la vidéo *" fullWidth {...register('videoUrl')} error={!!errors.videoUrl} helperText={errors.videoUrl?.message ?? 'YouTube, Vimeo, URL directe...'} />
        <TextField label="Miniature (URL image)" fullWidth {...register('thumbnailUrl')} />
        <TextField label="Description" fullWidth multiline rows={2} {...register('description')} />
        <Stack direction="row" spacing={2}>
          <TextField label="Prédicateur" fullWidth {...register('preacher')} />
          <TextField label="Série" fullWidth {...register('series')} />
        </Stack>
        <Controller name="visibility" control={control} render={({ field }) => (
          <TextField select label="Visibilité" fullWidth {...field}>
            {Object.entries(VISIBILITY_LABELS).map(([v, l]) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
          </TextField>
        )} />
        <TextField label="Tags (séparés par virgule)" fullWidth {...register('tags')} />
        <TextField label="Références bibliques (séparées par virgule)" fullWidth {...register('verseRefs')} helperText="Ex: Jean 3:16, Psaume 23" />
        <Button type="submit" variant="contained" fullWidth size="large" disabled={isSubmitting || mutation.isPending}>
          {replay ? 'Mettre à jour' : 'Ajouter le replay'}
        </Button>
      </Stack>
    </Box>
  );
}

export default function ReplaysPage() {
  const qc = useQueryClient();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<MediaReplay | undefined>();
  const [search, setSearch] = useState('');
  const [visibility, setVisibility] = useState('');

  const filters = {
    ...(search     ? { search }               : {}),
    ...(visibility ? { visibility }           : {}),
  };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.live.replays(filters),
    queryFn: () => api.get<{ data: MediaReplay[] }>(E.live.replays, { params: filters }).then(r => r.data.data),
  });

  const del = useMutation({
    mutationFn: (id: string) => api.delete(E.live.replay(id)),
    onSuccess: () => qc.invalidateQueries({ queryKey: queryKeys.live.replays() }),
  });

  if (isError) return <ErrorState onRetry={refetch} />;

  return (
    <Box>
      <PageHeader
        title="Médiathèque"
        subtitle="Replays, prédications et archives vidéo"
        actions={
          <Button variant="contained" startIcon={<Plus size={16} />} onClick={() => { setEditing(undefined); setDrawerOpen(true); }}>
            Ajouter un replay
          </Button>
        }
      />

      <SectionCard>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={2}>
          <TextField placeholder="Rechercher..." size="small" value={search} onChange={e => setSearch(e.target.value)}
            InputProps={{ startAdornment: <Search size={16} style={{ marginRight: 8, color: '#aaa' }} /> }} sx={{ flex: 1 }} />
          <TextField select size="small" value={visibility} onChange={e => setVisibility(e.target.value)} sx={{ minWidth: 160 }} label="Visibilité">
            <MenuItem value="">Toutes</MenuItem>
            {Object.entries(VISIBILITY_LABELS).map(([v, l]) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
          </TextField>
        </Stack>

        {isLoading ? <TableSkeleton rows={4} columns={4} /> : !data?.length ? (
          <Alert severity="info">Aucun replay dans la médiathèque.</Alert>
        ) : (
          <Grid container spacing={2}>
            {data.map(replay => (
              <Grid item xs={12} sm={6} md={4} key={replay.id}>
                <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden', '&:hover': { boxShadow: 3 } }}>
                  {replay.thumbnailUrl ? (
                    <Box component="img" src={replay.thumbnailUrl} alt={replay.title}
                      sx={{ width: '100%', height: 160, objectFit: 'cover', bgcolor: 'grey.200' }} />
                  ) : (
                    <Box sx={{ height: 160, bgcolor: 'grey.800', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <PlayCircle size={40} color="white" />
                    </Box>
                  )}
                  <Box sx={{ p: 2 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="flex-start">
                      <Stack spacing={0.5} flex={1} minWidth={0}>
                        <Typography fontWeight={700} noWrap>{replay.title}</Typography>
                        {replay.preacher && <Typography variant="caption" color="text.secondary">{replay.preacher}</Typography>}
                        {replay.series && <Typography variant="caption" color="primary.main">{replay.series}</Typography>}
                        <Stack direction="row" spacing={1} mt={0.5}>
                          <Chip label={VISIBILITY_LABELS[replay.visibility]} color={VISIBILITY_COLOR[replay.visibility]} size="small" />
                          <Stack direction="row" spacing={0.5} alignItems="center">
                            <Eye size={12} color="#999" />
                            <Typography variant="caption" color="text.secondary">{replay.viewCount}</Typography>
                          </Stack>
                        </Stack>
                      </Stack>
                      <Stack direction="row" spacing={0.5}>
                        <IconButton size="small" onClick={() => { setEditing(replay); setDrawerOpen(true); }}><Pencil size={14} /></IconButton>
                        <IconButton size="small" color="error" onClick={() => del.mutate(replay.id)}><Trash2 size={14} /></IconButton>
                      </Stack>
                    </Stack>
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
        )}
      </SectionCard>

      <FormDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title={editing ? 'Modifier le replay' : 'Ajouter un replay'}>
        <ReplayForm replay={editing} onSuccess={() => { setDrawerOpen(false); refetch(); }} />
      </FormDrawer>
    </Box>
  );
}
