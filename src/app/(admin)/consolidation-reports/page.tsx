'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Box, Chip, Grid2, LinearProgress, Stack, Tab, Tabs,
  Table, TableBody, TableCell, TableHead, TableRow, Typography,
} from '@mui/material';
import { BarChart2, TrendingDown, TrendingUp } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { KpiCard } from '@/components/ui/KpiCard';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';

interface WeeklyReport {
  weekStart: string;
  weekEnd: string;
  totalSouls: number;
  newSouls: number;
  consolidated: number;
  atRisk: number;
  inFd: number;
  byStatus: Array<{ status: string; count: number }>;
}

interface GrowthPipeline {
  stages: Array<{ stage: string; count: number; percentage: number }>;
}

interface LossesReport {
  total: number;
  reasons: Array<{ reason: string; count: number; percentage: number }>;
}

export default function ConsolidationReportsPage() {
  const [tab, setTab] = useState(0);

  const { data: weeklyData, isLoading: weeklyLoading, isError: weeklyError, refetch: weeklyRefetch } = useQuery({
    queryKey: queryKeys.consolidationReports.weekly,
    queryFn: () => api.get<WeeklyReport>(E.consolidationReports.weekly),
    enabled: tab === 0,
  });

  const { data: growthData, isLoading: growthLoading, isError: growthError, refetch: growthRefetch } = useQuery({
    queryKey: queryKeys.consolidationReports.growth,
    queryFn: () => api.get<GrowthPipeline>(E.consolidationReports.growth),
    enabled: tab === 1,
  });

  const { data: lossesData, isLoading: lossesLoading, isError: lossesError, refetch: lossesRefetch } = useQuery({
    queryKey: queryKeys.consolidationReports.losses,
    queryFn: () => api.get<LossesReport>(E.consolidationReports.losses),
    enabled: tab === 2,
  });

  const weekly = weeklyData?.data;
  const growth = growthData?.data;
  const losses = lossesData?.data;

  return (
    <>
      <PageHeader
        title="Rapports de consolidation"
        subtitle="Analyse et suivi de la consolidation"
      />

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab label="Rapport hebdomadaire" />
        <Tab label="Pipeline de croissance" />
        <Tab label="Pertes & Absences" />
      </Tabs>

      {tab === 0 && (
        <>
          {weeklyLoading ? (
            <Grid2 container spacing={2} mb={3}>
              {Array.from({ length: 5 }).map((_, i) => (
                <Grid2 key={i} size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
                  <KpiCard label="" value={0} icon={<BarChart2 size={22} />} loading />
                </Grid2>
              ))}
            </Grid2>
          ) : weeklyError ? (
            <ErrorState onRetry={weeklyRefetch} />
          ) : weekly ? (
            <>
              <Box mb={1}>
                <Typography variant="body2" color="text.secondary">
                  Semaine du {new Date(weekly.weekStart).toLocaleDateString('fr-FR')} au {new Date(weekly.weekEnd).toLocaleDateString('fr-FR')}
                </Typography>
              </Box>
              <Grid2 container spacing={2} mb={3}>
                <Grid2 size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
                  <KpiCard label="Total âmes" value={weekly.totalSouls} icon={<BarChart2 size={22} />} iconBg="#3F51B5" />
                </Grid2>
                <Grid2 size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
                  <KpiCard label="Nouvelles âmes" value={weekly.newSouls} icon={<TrendingUp size={22} />} iconBg="#00BCD4" />
                </Grid2>
                <Grid2 size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
                  <KpiCard label="Consolidés" value={weekly.consolidated} icon={<TrendingUp size={22} />} iconBg="#4CAF50" />
                </Grid2>
                <Grid2 size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
                  <KpiCard label="À risque" value={weekly.atRisk} icon={<TrendingDown size={22} />} iconBg="#F44336" />
                </Grid2>
                <Grid2 size={{ xs: 12, sm: 6, md: 4, lg: 2.4 }}>
                  <KpiCard label="En FD" value={weekly.inFd} icon={<BarChart2 size={22} />} iconBg="#9C27B0" />
                </Grid2>
              </Grid2>

              <SectionCard title="Répartition par statut">
                {weekly.byStatus?.length === 0 ? (
                  <EmptyState title="Aucune donnée" />
                ) : (
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Statut</TableCell>
                        <TableCell align="right">Nombre</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {weekly.byStatus?.map((row) => (
                        <TableRow key={row.status}>
                          <TableCell><Chip label={row.status} size="small" /></TableCell>
                          <TableCell align="right">
                            <Typography variant="body2" fontWeight={600}>{row.count}</Typography>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                )}
              </SectionCard>
            </>
          ) : null}
        </>
      )}

      {tab === 1 && (
        <SectionCard title="Pipeline de croissance" subtitle="Progression des âmes par étape">
          {growthLoading ? (
            <TableSkeleton rows={6} columns={2} />
          ) : growthError ? (
            <ErrorState onRetry={growthRefetch} />
          ) : !growth || growth.stages?.length === 0 ? (
            <EmptyState title="Aucune donnée" description="Pas de données de pipeline disponibles." />
          ) : (
            <Stack spacing={2}>
              {growth.stages.map((stage) => (
                <Box key={stage.stage}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" mb={0.5}>
                    <Typography variant="body2" fontWeight={500}>{stage.stage}</Typography>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Typography variant="body2" color="text.secondary">{stage.count}</Typography>
                      <Typography variant="caption" color="text.secondary">({stage.percentage}%)</Typography>
                    </Stack>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={Math.min(stage.percentage, 100)}
                    sx={{ height: 10, borderRadius: 5 }}
                  />
                </Box>
              ))}
            </Stack>
          )}
        </SectionCard>
      )}

      {tab === 2 && (
        <SectionCard title="Raisons des pertes & absences" subtitle={losses ? `Total: ${losses.total} âmes` : undefined}>
          {lossesLoading ? (
            <TableSkeleton rows={6} columns={3} />
          ) : lossesError ? (
            <ErrorState onRetry={lossesRefetch} />
          ) : !losses || losses.reasons?.length === 0 ? (
            <EmptyState title="Aucune donnée" description="Aucune perte enregistrée." />
          ) : (
            <Stack spacing={2}>
              {losses.reasons.map((item) => (
                <Box key={item.reason}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" mb={0.5}>
                    <Typography variant="body2" fontWeight={500}>{item.reason}</Typography>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Chip label={item.count} size="small" color="error" variant="outlined" />
                      <Typography variant="caption" color="text.secondary">{item.percentage}%</Typography>
                    </Stack>
                  </Stack>
                  <LinearProgress
                    variant="determinate"
                    value={Math.min(item.percentage, 100)}
                    color="error"
                    sx={{ height: 8, borderRadius: 4 }}
                  />
                </Box>
              ))}
            </Stack>
          )}
        </SectionCard>
      )}
    </>
  );
}
