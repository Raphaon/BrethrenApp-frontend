'use client';

import { useQuery } from '@tanstack/react-query';
import {
  Box, Button, Chip, Grid, Paper, Skeleton, Stack, Typography,
} from '@mui/material';
import { BarChart2, Eye, MousePointerClick, Send, TrendingUp, Plus, ExternalLink } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { ErrorState } from '@/components/ui/ErrorState';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import type { PortalOverview, CampaignStatus, CampaignType } from '@/types/portal.types';

const CAMPAIGN_TYPE_LABELS: Record<CampaignType, string> = {
  DONATION:              'Don',
  VISITOR_REGISTRATION:  'Nouveau visiteur',
  PRAYER_REQUEST:        'Demande de prière',
  EVENT_REGISTRATION:    'Inscription événement',
  VOLUNTEER_SIGNUP:      'Bénévolat',
  MINISTRY_JOIN:         'Ministère',
  CONTACT_REQUEST:       'Prise de contact',
  CHECKIN:               'Check-in',
  CUSTOM:                'Personnalisé',
};

const STATUS_COLOR: Record<CampaignStatus, 'success' | 'warning' | 'default' | 'error' | 'info'> = {
  ACTIVE:   'success',
  DRAFT:    'default',
  PAUSED:   'warning',
  EXPIRED:  'error',
  ARCHIVED: 'default',
};

const STATUS_LABELS: Record<CampaignStatus, string> = {
  ACTIVE: 'Active', DRAFT: 'Brouillon', PAUSED: 'Suspendue', EXPIRED: 'Expirée', ARCHIVED: 'Archivée',
};

function KpiCard({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: number | string; sub?: string }) {
  return (
    <Paper sx={{ p: 2.5, borderRadius: 2, height: '100%' }} elevation={0} variant="outlined">
      <Stack direction="row" spacing={2} alignItems="center">
        <Box sx={{ p: 1.5, bgcolor: 'primary.lighter', borderRadius: 2, color: 'primary.main' }}>{icon}</Box>
        <Box>
          <Typography variant="h5" fontWeight={700}>{value}</Typography>
          <Typography variant="body2" color="text.secondary">{label}</Typography>
          {sub && <Typography variant="caption" color="text.secondary">{sub}</Typography>}
        </Box>
      </Stack>
    </Paper>
  );
}

export default function PortailDashboard() {
  const router = useRouter();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.publicCampaigns.overview,
    queryFn: () => api.get<{ data: PortalOverview }>(E.publicCampaigns.overview).then(r => r.data.data),
  });

  if (isError) return <ErrorState onRetry={refetch} />;

  return (
    <Box>
      <PageHeader
        title="Portail public"
        subtitle="QR Codes, liens partagés, formulaires et campagnes d'engagement"
        actions={
          <Button
            variant="contained"
            startIcon={<Plus size={16} />}
            onClick={() => router.push('/portail/campagnes')}
          >
            Nouvelle campagne
          </Button>
        }
      />

      {/* KPIs */}
      <Grid container spacing={2} mb={3}>
        {isLoading ? (
          Array.from({ length: 6 }).map((_, i) => (
            <Grid item xs={12} sm={6} md={4} key={i}>
              <Skeleton variant="rounded" height={90} />
            </Grid>
          ))
        ) : (
          <>
            <Grid item xs={12} sm={6} md={4}>
              <KpiCard icon={<Send size={20} />} label="Campagnes actives" value={data?.activeCampaigns ?? 0} sub={`${data?.totalCampaigns ?? 0} au total`} />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <KpiCard icon={<Eye size={20} />} label="Vues aujourd'hui" value={data?.todayViews ?? 0} />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <KpiCard icon={<MousePointerClick size={20} />} label="Scans aujourd'hui" value={data?.todayScans ?? 0} />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <KpiCard icon={<TrendingUp size={20} />} label="Soumissions aujourd'hui" value={data?.todaySubmissions ?? 0} />
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <KpiCard icon={<BarChart2 size={20} />} label="Soumissions ce mois" value={data?.monthSubmissions ?? 0} />
            </Grid>
          </>
        )}
      </Grid>

      {/* Top campagnes */}
      <SectionCard title="Campagnes récentes" subtitle="Les dernières campagnes créées">
        {isLoading ? (
          Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} height={60} sx={{ mb: 1 }} />)
        ) : !data?.topCampaigns?.length ? (
          <Stack alignItems="center" py={4} spacing={2}>
            <Send size={40} color="#ccc" />
            <Typography color="text.secondary">Aucune campagne créée</Typography>
            <Button variant="outlined" startIcon={<Plus size={14} />} onClick={() => router.push('/portail/campagnes')}>
              Créer ma première campagne
            </Button>
          </Stack>
        ) : (
          <Stack spacing={1}>
            {data.topCampaigns.map(c => (
              <Paper
                key={c.id}
                variant="outlined"
                sx={{ p: 2, borderRadius: 2, cursor: 'pointer', '&:hover': { bgcolor: 'grey.50' } }}
                onClick={() => router.push(`/portail/campagnes/${c.id}`)}
              >
                <Stack direction="row" alignItems="center" justifyContent="space-between">
                  <Stack>
                    <Typography fontWeight={600}>{c.title}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {CAMPAIGN_TYPE_LABELS[c.type]} · {c._count?.submissions ?? 0} soumission(s)
                    </Typography>
                  </Stack>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Chip label={STATUS_LABELS[c.status]} color={STATUS_COLOR[c.status]} size="small" />
                    <ExternalLink size={16} color="#aaa" />
                  </Stack>
                </Stack>
              </Paper>
            ))}
          </Stack>
        )}
      </SectionCard>

      {/* Accès rapide */}
      <Box mt={3}>
        <Typography variant="subtitle1" fontWeight={700} mb={2}>Accès rapide</Typography>
        <Grid container spacing={2}>
          {[
            { label: 'Gérer les campagnes', href: '/portail/campagnes', icon: <Send size={18} /> },
            { label: 'Voir les soumissions', href: '/portail/soumissions', icon: <TrendingUp size={18} /> },
            { label: 'Analytics', href: '/portail/analytics', icon: <BarChart2 size={18} /> },
          ].map(item => (
            <Grid item xs={12} sm={4} key={item.href}>
              <Button
                fullWidth
                variant="outlined"
                startIcon={item.icon}
                sx={{ py: 1.5, justifyContent: 'flex-start', borderRadius: 2 }}
                onClick={() => router.push(item.href)}
              >
                {item.label}
              </Button>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Box>
  );
}
