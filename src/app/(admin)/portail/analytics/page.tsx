'use client';

import { useRouter } from 'next/navigation';
import {
  Box, Typography, Stack, Chip, Table, TableBody,
  TableCell, TableHead, TableRow, LinearProgress, Button,
} from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import { BarChart2, TrendingUp, Eye, QrCode, Send, Zap, ArrowRight } from 'lucide-react';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import E from '@/lib/api/endpoints';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import type { PortalOverview, CampaignAnalytics, PublicCampaign } from '@/types/portal.types';

const TYPE_LABEL: Record<string, string> = {
  DONATION:             'Don',
  VISITOR_REGISTRATION: 'Inscription visiteur',
  PRAYER_REQUEST:       'Demande de prière',
  EVENT_REGISTRATION:   'Inscription événement',
  VOLUNTEER_SIGNUP:     'Bénévolat',
  MINISTRY_JOIN:        'Rejoindre un ministère',
  CONTACT_REQUEST:      'Prise de contact',
  CHECKIN:              'Check-in',
  CUSTOM:               'Personnalisé',
};

const SOURCE_LABEL: Record<string, string> = {
  DEFAULT: 'Par défaut', YOUTUBE: 'YouTube', FACEBOOK: 'Facebook',
  INSTAGRAM: 'Instagram', POSTER: 'Affiche', WHATSAPP: 'WhatsApp',
  EMAIL: 'Email', WEBSITE: 'Site web', EVENT_SCREEN: 'Écran', OTHER: 'Autre',
};

// ─── Carte KPI ────────────────────────────────────────────────────────────────

function KpiCard({
  icon, label, value, sub, color,
}: {
  icon: React.ReactNode;
  label: string;
  value: number | string;
  sub?: string;
  color: string;
}) {
  return (
    <Box sx={{ flex: 1, minWidth: 150 }}>
      <SectionCard>
        <Stack direction="row" spacing={1.5} alignItems="flex-start">
          <Box
            sx={{
              width: 40, height: 40, borderRadius: 2,
              bgcolor: `${color}18`, display: 'flex',
              alignItems: 'center', justifyContent: 'center',
              color, flexShrink: 0,
            }}
          >
            {icon}
          </Box>
          <Box>
            <Typography variant="h5" fontWeight={800} color={color} lineHeight={1.2}>
              {value}
            </Typography>
            <Typography variant="caption" color="text.secondary" display="block">{label}</Typography>
            {sub && <Typography variant="caption" color="text.disabled">{sub}</Typography>}
          </Box>
        </Stack>
      </SectionCard>
    </Box>
  );
}

// ─── Barre de progression ─────────────────────────────────────────────────────

function ProgressBar({ value, max, label }: { value: number; max: number; label: string }) {
  const pct = max > 0 ? Math.round((value / max) * 100) : 0;
  return (
    <Box sx={{ mb: 1.5 }}>
      <Stack direction="row" justifyContent="space-between" mb={0.5}>
        <Typography variant="caption">{label}</Typography>
        <Typography variant="caption" fontWeight={700}>{value.toLocaleString()} ({pct}%)</Typography>
      </Stack>
      <LinearProgress
        variant="determinate"
        value={pct}
        sx={{ height: 6, borderRadius: 3, bgcolor: 'action.hover', '& .MuiLinearProgress-bar': { borderRadius: 3 } }}
      />
    </Box>
  );
}

// ─── Page principale ──────────────────────────────────────────────────────────

export default function PortailAnalyticsPage() {
  const router = useRouter();

  const { data: overview, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.publicCampaigns.overview,
    queryFn: () =>
      api.get<{ data: PortalOverview }>(E.publicCampaigns.overview)
        .then(r => r.data.data),
  });

  if (isLoading) {
    return (
      <Box>
        <PageHeader title="Analytics Portail" subtitle="Vue d'ensemble des performances du portail public" />
        <TableSkeleton rows={6} />
      </Box>
    );
  }

  if (isError || !overview) {
    return (
      <Box>
        <PageHeader title="Analytics Portail" subtitle="Vue d'ensemble des performances du portail public" />
        <ErrorState message="Impossible de charger les analytics" onRetry={() => refetch()} />
      </Box>
    );
  }

  const topMax = overview.topCampaigns[0]?._count?.submissions ?? 1;

  return (
    <Box>
      <PageHeader
        title="Analytics Portail"
        subtitle="Performances du portail public et des campagnes"
        actions={
          <Button
            variant="outlined"
            startIcon={<Send size={14} />}
            onClick={() => router.push('/portail/campagnes')}
          >
            Gérer les campagnes
          </Button>
        }
      />

      {/* ── KPIs ───────────────────────────────────────────────────────────── */}
      <Stack direction="row" spacing={2} mb={3} flexWrap="wrap">
        <KpiCard
          icon={<BarChart2 size={20} />}
          label="Campagnes actives"
          value={overview.activeCampaigns}
          sub={`${overview.totalCampaigns} au total`}
          color="#6366f1"
        />
        <KpiCard
          icon={<Eye size={20} />}
          label="Vues aujourd'hui"
          value={overview.todayViews.toLocaleString()}
          color="#3b82f6"
        />
        <KpiCard
          icon={<QrCode size={20} />}
          label="Scans aujourd'hui"
          value={overview.todayScans.toLocaleString()}
          color="#f59e0b"
        />
        <KpiCard
          icon={<Zap size={20} />}
          label="Soumissions aujourd'hui"
          value={overview.todaySubmissions.toLocaleString()}
          color="#22c55e"
        />
        <KpiCard
          icon={<TrendingUp size={20} />}
          label="Soumissions ce mois"
          value={overview.monthSubmissions.toLocaleString()}
          color="#ec4899"
        />
      </Stack>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} mb={3}>
        {/* ── Top Campagnes ───────────────────────────────────────────────── */}
        <Box sx={{ flex: 2 }}>
          <SectionCard title="Top campagnes (soumissions)">
            {overview.topCampaigns.length === 0 ? (
              <Typography variant="body2" color="text.secondary">Aucune donnée disponible.</Typography>
            ) : (
              <Box>
                {overview.topCampaigns.map(c => (
                  <ProgressBar
                    key={c.id}
                    label={c.title}
                    value={c._count?.submissions ?? 0}
                    max={topMax}
                  />
                ))}
              </Box>
            )}
          </SectionCard>
        </Box>

        {/* ── Taux de conversion estimé ───────────────────────────────────── */}
        <Box sx={{ flex: 1 }}>
          <SectionCard title="Vue d'ensemble du mois">
            <Stack spacing={1.5}>
              <Box sx={{ p: 1.5, bgcolor: 'primary.50', borderRadius: 2 }}>
                <Typography variant="caption" color="text.secondary">Taux conversion (scans → soumissions)</Typography>
                <Typography variant="h6" fontWeight={800} color="primary.main">
                  {overview.todayScans > 0
                    ? `${Math.round((overview.todaySubmissions / overview.todayScans) * 100)}%`
                    : '—'}
                </Typography>
              </Box>
              <Box sx={{ p: 1.5, bgcolor: 'success.50', borderRadius: 2 }}>
                <Typography variant="caption" color="text.secondary">Campagnes actives / total</Typography>
                <Typography variant="h6" fontWeight={800} color="success.main">
                  {overview.activeCampaigns} / {overview.totalCampaigns}
                </Typography>
              </Box>
              <Box sx={{ p: 1.5, bgcolor: 'warning.50', borderRadius: 2 }}>
                <Typography variant="caption" color="text.secondary">Soumissions (mois en cours)</Typography>
                <Typography variant="h6" fontWeight={800} color="warning.main">
                  {overview.monthSubmissions.toLocaleString()}
                </Typography>
              </Box>
            </Stack>
          </SectionCard>
        </Box>
      </Stack>

      {/* ── Table des campagnes ─────────────────────────────────────────────── */}
      <SectionCard title="Détail par campagne" noPadding>
        {overview.topCampaigns.length === 0 ? (
          <Box sx={{ p: 3 }}>
            <Typography variant="body2" color="text.secondary">
              Aucune campagne avec des données pour le moment.
            </Typography>
          </Box>
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Campagne</TableCell>
                <TableCell>Type</TableCell>
                <TableCell>Statut</TableCell>
                <TableCell align="right">Soumissions</TableCell>
                <TableCell align="right">Liens</TableCell>
                <TableCell />
              </TableRow>
            </TableHead>
            <TableBody>
              {overview.topCampaigns.map(c => (
                <TableRow key={c.id} hover sx={{ cursor: 'pointer' }}
                  onClick={() => router.push(`/portail/campagnes/${c.id}`)}>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>{c.title}</Typography>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={TYPE_LABEL[c.type] ?? c.type}
                      size="small"
                      variant="outlined"
                    />
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={c.status}
                      size="small"
                      color={c.status === 'ACTIVE' ? 'success' : c.status === 'PAUSED' ? 'warning' : 'default'}
                    />
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2" fontWeight={700} color="primary.main">
                      {(c._count?.submissions ?? 0).toLocaleString()}
                    </Typography>
                  </TableCell>
                  <TableCell align="right">
                    <Typography variant="body2">{c._count?.links ?? 0}</Typography>
                  </TableCell>
                  <TableCell>
                    <ArrowRight size={14} color="var(--mui-palette-text-secondary)" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </SectionCard>
    </Box>
  );
}
