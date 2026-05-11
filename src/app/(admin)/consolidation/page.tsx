'use client';

import { useQuery } from '@tanstack/react-query';
import { Box, Chip, Grid2, Typography } from '@mui/material';
import { AlertTriangle, Users, TrendingUp, ShieldCheck, UserX, UserCheck } from 'lucide-react';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { KpiCard } from '@/components/ui/KpiCard';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import type { SoulKpis, Soul } from '@/types/soul.types';
import { useRouter } from 'next/navigation';

const statusColors: Record<string, 'default' | 'error' | 'warning' | 'success' | 'info' | 'primary' | 'secondary'> = {
  AT_RISK: 'error',
  TASK_FORCE: 'error',
  LOST: 'error',
  NEW: 'info',
  IN_FD: 'primary',
  CONSOLIDATED: 'success',
  ACTIVE_MEMBER: 'success',
};

export default function ConsolidationDashboardPage() {
  const router = useRouter();

  const { data: kpis, isLoading: kpisLoading, isError: kpisError, refetch: kpisRefetch } = useQuery({
    queryKey: queryKeys.souls.kpis,
    queryFn: () => api.get<{ data: SoulKpis }>(E.souls.kpis).then((r) => r.data.data),
  });

  const { data: alerts, isLoading: alertsLoading, isError: alertsError, refetch: alertsRefetch } = useQuery({
    queryKey: queryKeys.souls.alerts,
    queryFn: () => api.get<{ data: Soul[] }>(E.souls.alerts).then((r) => r.data.data),
  });

  const columns: GridColDef<Soul>[] = [
    {
      field: 'name',
      headerName: 'Nom',
      flex: 1,
      valueGetter: (_val, row) => `${row.firstName} ${row.lastName}`,
      renderCell: ({ row }) => (
        <Typography
          variant="body2"
          sx={{ cursor: 'pointer', color: 'primary.main', fontWeight: 600 }}
          onClick={() => router.push(`/souls/${row.id}`)}
        >
          {row.firstName} {row.lastName}
        </Typography>
      ),
    },
    {
      field: 'status',
      headerName: 'Statut',
      width: 150,
      renderCell: ({ value }) => (
        <Chip label={value} size="small" color={statusColors[value] ?? 'default'} />
      ),
    },
    {
      field: 'riskScore',
      headerName: 'Score risque',
      width: 130,
      renderCell: ({ value }) => (
        <Chip
          label={value}
          size="small"
          color={value >= 40 ? 'error' : value >= 20 ? 'warning' : 'success'}
          variant="outlined"
        />
      ),
    },
    {
      field: 'consecutiveAbsences',
      headerName: 'Absences',
      width: 110,
    },
    {
      field: 'lastContactDate',
      headerName: 'Dernier contact',
      width: 150,
      valueFormatter: (value) => value ? new Date(value as string).toLocaleDateString('fr-FR') : '—',
    },
    {
      field: 'assembly',
      headerName: 'Assemblée',
      width: 160,
      valueGetter: (_val, row) => row.assembly?.name ?? '—',
    },
  ];

  return (
    <>
      <PageHeader
        title="Consolidation"
        subtitle="Vue d'ensemble du suivi des âmes"
      />

      {kpisError ? (
        <ErrorState onRetry={kpisRefetch} />
      ) : (
        <Grid2 container spacing={2} mb={3}>
          <Grid2 size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
            <KpiCard label="Total âmes" value={kpis?.total ?? 0} icon={<Users size={22} />} iconBg="#3F51B5" loading={kpisLoading} />
          </Grid2>
          <Grid2 size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
            <KpiCard label="À risque" value={kpis?.atRisk ?? 0} icon={<AlertTriangle size={22} />} iconBg="#F44336" loading={kpisLoading} />
          </Grid2>
          <Grid2 size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
            <KpiCard label="En FD" value={kpis?.inFd ?? 0} icon={<TrendingUp size={22} />} iconBg="#9C27B0" loading={kpisLoading} />
          </Grid2>
          <Grid2 size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
            <KpiCard label="Consolidés" value={kpis?.consolidated ?? 0} icon={<ShieldCheck size={22} />} iconBg="#4CAF50" loading={kpisLoading} />
          </Grid2>
          <Grid2 size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
            <KpiCard label="Non assignés" value={kpis?.unassigned ?? 0} icon={<UserX size={22} />} iconBg="#FF9800" loading={kpisLoading} />
          </Grid2>
          <Grid2 size={{ xs: 12, sm: 6, md: 4, lg: 2 }}>
            <KpiCard label="Nouveaux (7j)" value={kpis?.newLast7d ?? 0} icon={<UserCheck size={22} />} iconBg="#00BCD4" loading={kpisLoading} />
          </Grid2>
        </Grid2>
      )}

      <SectionCard title="Alertes — âmes à risque" noPadding>
        {alertsLoading ? (
          <Box p={2}><TableSkeleton rows={5} columns={5} /></Box>
        ) : alertsError ? (
          <ErrorState onRetry={alertsRefetch} />
        ) : (alerts ?? []).length === 0 ? (
          <EmptyState title="Aucune alerte" description="Toutes les âmes sont en bonne voie." />
        ) : (
          <DataGrid
            rows={alerts ?? []}
            columns={columns}
            autoHeight
            pageSizeOptions={[10, 25, 50]}
            initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
            disableRowSelectionOnClick
            sx={{ border: 0 }}
          />
        )}
      </SectionCard>
    </>
  );
}
