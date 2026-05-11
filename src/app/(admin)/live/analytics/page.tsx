'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Box, Grid, MenuItem, Paper, Stack, TextField, Typography,
} from '@mui/material';
import { Eye, Users, MessageSquare, Heart, Zap, TrendingUp } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { ErrorState } from '@/components/ui/ErrorState';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import type { LiveService, LiveAnalytics } from '@/types/live.types';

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

export default function LiveAnalyticsPage() {
  const [selectedServiceId, setSelectedServiceId] = useState('');

  const { data: services } = useQuery({
    queryKey: queryKeys.live.services({ status: 'ENDED' }),
    queryFn: () => api.get<{ data: LiveService[] }>(E.live.services, { params: { status: 'ENDED', limit: 50 } }).then(r => r.data.data),
  });

  const { data: analytics, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.live.analytics(selectedServiceId),
    queryFn: () => api.get<{ data: LiveAnalytics }>(E.live.analytics(selectedServiceId)).then(r => r.data.data),
    enabled: !!selectedServiceId,
  });

  if (isError) return <ErrorState onRetry={refetch} />;

  return (
    <Box>
      <PageHeader title="Analytics Live" subtitle="Performances et engagement de vos cultes en ligne" />

      <Stack direction="row" mb={3}>
        <TextField
          select label="Sélectionner un culte" value={selectedServiceId}
          onChange={e => setSelectedServiceId(e.target.value)} sx={{ minWidth: 350 }} size="small"
        >
          <MenuItem value=""><em>Choisir un live...</em></MenuItem>
          {(services ?? []).map(s => (
            <MenuItem key={s.id} value={s.id}>
              {s.title} — {s.actualStartAt ? new Date(s.actualStartAt).toLocaleDateString('fr-FR') : '?'}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      {!selectedServiceId && (
        <Paper variant="outlined" sx={{ p: 6, borderRadius: 2, textAlign: 'center' }}>
          <TrendingUp size={48} color="#ccc" />
          <Typography color="text.secondary" mt={2}>Sélectionnez un culte pour voir ses analytics</Typography>
        </Paper>
      )}

      {selectedServiceId && analytics && (
        <Grid container spacing={2}>
          {/* KPIs principaux */}
          <Grid item xs={6} sm={4} md={2}>
            <KpiCard icon={<Eye size={20} />} label="Vues totales" value={analytics.service.viewCount} />
          </Grid>
          <Grid item xs={6} sm={4} md={2}>
            <KpiCard icon={<Users size={20} />} label="Sessions" value={analytics.viewers.total} />
          </Grid>
          <Grid item xs={6} sm={4} md={2}>
            <KpiCard icon={<MessageSquare size={20} />} label="Messages chat" value={analytics.engagement.totalMessages} />
          </Grid>
          <Grid item xs={6} sm={4} md={2}>
            <KpiCard icon={<Heart size={20} />} label="Prières" value={analytics.engagement.prayerRequests} color="error.main" />
          </Grid>
          <Grid item xs={6} sm={4} md={2}>
            <KpiCard icon={<Zap size={20} />} label="Durée moy (s)" value={analytics.viewers.avgDurationSec} />
          </Grid>
          <Grid item xs={6} sm={4} md={2}>
            <KpiCard icon={<TrendingUp size={20} />} label="Durée live (min)" value={analytics.service.actualDurationMin ?? '—'} />
          </Grid>

          {/* Engagement par type */}
          <Grid item xs={12} md={6}>
            <SectionCard title="Engagement par type">
              {analytics.engagement.byType.length === 0 ? (
                <Typography color="text.secondary" py={2} align="center">Aucun événement enregistré</Typography>
              ) : analytics.engagement.byType.map(e => {
                const total = analytics.engagement.byType.reduce((s, x) => s + x._count.type, 0);
                const pct = total > 0 ? Math.round((e._count.type / total) * 100) : 0;
                return (
                  <Stack key={e.type} direction="row" alignItems="center" justifyContent="space-between" py={1} borderBottom="1px solid #f0f0f0">
                    <Typography variant="body2">{e.type.replace(/_/g, ' ')}</Typography>
                    <Stack direction="row" spacing={2} alignItems="center">
                      <Typography variant="body2" fontWeight={600}>{e._count.type}</Typography>
                      <Typography variant="caption" color="text.secondary">{pct}%</Typography>
                    </Stack>
                  </Stack>
                );
              })}
            </SectionCard>
          </Grid>

          {/* Prières par statut */}
          <Grid item xs={12} md={6}>
            <SectionCard title="Demandes de prière par statut">
              {analytics.prayers.length === 0 ? (
                <Typography color="text.secondary" py={2} align="center">Aucune demande</Typography>
              ) : analytics.prayers.map(p => (
                <Stack key={p.status} direction="row" justifyContent="space-between" py={1} borderBottom="1px solid #f0f0f0">
                  <Typography variant="body2">{p.status.replace(/_/g, ' ')}</Typography>
                  <Typography variant="body2" fontWeight={600}>{p._count.status}</Typography>
                </Stack>
              ))}
            </SectionCard>
          </Grid>
        </Grid>
      )}
    </Box>
  );
}
