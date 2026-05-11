'use client';

import { useQuery } from '@tanstack/react-query';
import {
  Box, Button, Chip, Grid, Paper, Skeleton, Stack, Typography,
} from '@mui/material';
import { Plus, Radio, Video, PlayCircle, Eye, Users, Heart } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { ErrorState } from '@/components/ui/ErrorState';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import type { LiveService, LiveServiceStatus } from '@/types/live.types';

const STATUS_COLOR: Record<LiveServiceStatus, 'error' | 'success' | 'warning' | 'default' | 'info'> = {
  LIVE: 'error', SCHEDULED: 'info', READY: 'success', DRAFT: 'default',
  ENDED: 'default', CANCELLED: 'default', ARCHIVED: 'default',
};

const STATUS_LABELS: Record<LiveServiceStatus, string> = {
  LIVE: '🔴 En direct', SCHEDULED: 'Planifié', READY: 'Prêt',
  DRAFT: 'Brouillon', ENDED: 'Terminé', CANCELLED: 'Annulé', ARCHIVED: 'Archivé',
};

function KpiCard({ icon, label, value, color = 'primary.main' }: { icon: React.ReactNode; label: string; value: number | string; color?: string }) {
  return (
    <Paper sx={{ p: 2.5, borderRadius: 2, height: '100%' }} elevation={0} variant="outlined">
      <Stack direction="row" spacing={2} alignItems="center">
        <Box sx={{ p: 1.5, bgcolor: 'primary.lighter', borderRadius: 2, color }}>{icon}</Box>
        <Box>
          <Typography variant="h5" fontWeight={700}>{value}</Typography>
          <Typography variant="body2" color="text.secondary">{label}</Typography>
        </Box>
      </Stack>
    </Paper>
  );
}

export default function LiveDashboard() {
  const router = useRouter();

  const { data: services, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.live.services(),
    queryFn: () => api.get<{ data: LiveService[] }>(E.live.services, { params: { limit: 20 } }).then(r => r.data.data),
  });

  const { data: channels } = useQuery({
    queryKey: queryKeys.live.channels(),
    queryFn: () => api.get<{ data: unknown[] }>(E.live.channels).then(r => r.data.data),
  });

  const live   = services?.filter(s => s.status === 'LIVE')      ?? [];
  const soon   = services?.filter(s => s.status === 'SCHEDULED') ?? [];
  const recent = services?.filter(s => s.status === 'ENDED').slice(0, 5) ?? [];
  const totalViews = services?.reduce((acc, s) => acc + s.viewCount, 0) ?? 0;

  if (isError) return <ErrorState onRetry={refetch} />;

  return (
    <Box>
      <PageHeader
        title="Live & Médias"
        subtitle="Diffusions en ligne, replays et engagement"
        actions={
          <Stack direction="row" spacing={1}>
            <Button variant="outlined" startIcon={<Radio size={16} />} onClick={() => router.push('/live/sources')}>Sources</Button>
            <Button variant="contained" startIcon={<Plus size={16} />} onClick={() => router.push('/live/services')}>Nouveau live</Button>
          </Stack>
        }
      />

      {/* KPIs */}
      <Grid container spacing={2} mb={3}>
        {isLoading ? Array.from({ length: 4 }).map((_, i) => (
          <Grid item xs={12} sm={6} md={3} key={i}><Skeleton variant="rounded" height={90} /></Grid>
        )) : (
          <>
            <Grid item xs={12} sm={6} md={3}>
              <KpiCard icon={<Radio size={20} />} label="Services live actifs" value={live.length} color="error.main" />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <KpiCard icon={<Video size={20} />} label="Lives planifiés" value={soon.length} color="info.main" />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <KpiCard icon={<Eye size={20} />} label="Vues totales" value={totalViews.toLocaleString()} />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <KpiCard icon={<Users size={20} />} label="Sources configurées" value={channels?.length ?? 0} />
            </Grid>
          </>
        )}
      </Grid>

      <Grid container spacing={2}>
        {/* En direct */}
        <Grid item xs={12} md={live.length > 0 ? 6 : 12}>
          <SectionCard title="En direct maintenant">
            {live.length === 0 ? (
              <Stack alignItems="center" py={3}>
                <Radio size={32} color="#ccc" />
                <Typography color="text.secondary" mt={1}>Aucun live en cours</Typography>
                <Button variant="outlined" size="small" sx={{ mt: 1 }} onClick={() => router.push('/live/services')}>Démarrer un live</Button>
              </Stack>
            ) : live.map(s => (
              <Paper key={s.id} variant="outlined" sx={{ p: 2, mb: 1, borderRadius: 2, borderColor: 'error.main', cursor: 'pointer' }}
                onClick={() => router.push(`/live/services/${s.id}`)}>
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                  <Stack>
                    <Typography fontWeight={700}>{s.title}</Typography>
                    <Typography variant="caption" color="text.secondary">{s.assembly?.name} · {s.viewCount} viewers</Typography>
                  </Stack>
                  <Chip label="🔴 LIVE" color="error" size="small" />
                </Stack>
              </Paper>
            ))}
          </SectionCard>
        </Grid>

        {/* Prochains lives */}
        <Grid item xs={12} md={6}>
          <SectionCard title="Prochains cultes live" subtitle="Planifiés ou en préparation">
            {soon.length === 0 ? (
              <Typography color="text.secondary" align="center" py={2}>Aucun live planifié</Typography>
            ) : soon.slice(0, 5).map(s => (
              <Stack key={s.id} direction="row" alignItems="center" justifyContent="space-between"
                py={1} borderBottom="1px solid #f0f0f0" sx={{ cursor: 'pointer' }}
                onClick={() => router.push(`/live/services/${s.id}`)}>
                <Stack>
                  <Typography variant="body2" fontWeight={600}>{s.title}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {s.scheduledStartAt ? new Date(s.scheduledStartAt).toLocaleString('fr-FR') : 'Date à définir'}
                  </Typography>
                </Stack>
                <Chip label={STATUS_LABELS[s.status]} color={STATUS_COLOR[s.status]} size="small" />
              </Stack>
            ))}
          </SectionCard>
        </Grid>

        {/* Replays récents */}
        <Grid item xs={12}>
          <SectionCard title="Derniers lives terminés">
            {recent.length === 0 ? (
              <Typography color="text.secondary" align="center" py={2}>Aucun live terminé</Typography>
            ) : (
              <Grid container spacing={1}>
                {recent.map(s => (
                  <Grid item xs={12} sm={6} md={4} key={s.id}>
                    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, cursor: 'pointer', '&:hover': { bgcolor: 'grey.50' } }}
                      onClick={() => router.push(`/live/services/${s.id}`)}>
                      <Stack spacing={0.5}>
                        <Typography variant="body2" fontWeight={600} noWrap>{s.title}</Typography>
                        <Stack direction="row" spacing={1}>
                          <Typography variant="caption" color="text.secondary">{s.viewCount} vues</Typography>
                          <Typography variant="caption" color="text.secondary">·</Typography>
                          <Typography variant="caption" color="text.secondary">{s.assembly?.name}</Typography>
                        </Stack>
                        {s.actualEndAt && (
                          <Typography variant="caption" color="text.secondary">
                            {new Date(s.actualEndAt).toLocaleDateString('fr-FR')}
                          </Typography>
                        )}
                      </Stack>
                    </Paper>
                  </Grid>
                ))}
              </Grid>
            )}
          </SectionCard>
        </Grid>
      </Grid>

      {/* Accès rapide */}
      <Box mt={2}>
        <Grid container spacing={2}>
          {[
            { label: 'Sources de diffusion', href: '/live/sources',   icon: <Radio size={18} /> },
            { label: 'Tous les lives',        href: '/live/services',  icon: <Video size={18} /> },
            { label: 'Médiathèque',           href: '/live/replays',   icon: <PlayCircle size={18} /> },
            { label: 'Analytics',             href: '/live/analytics', icon: <Heart size={18} /> },
          ].map(item => (
            <Grid item xs={6} sm={3} key={item.href}>
              <Button fullWidth variant="outlined" startIcon={item.icon}
                sx={{ py: 1.5, justifyContent: 'flex-start', borderRadius: 2 }}
                onClick={() => router.push(item.href)}
              >{item.label}</Button>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Box>
  );
}
