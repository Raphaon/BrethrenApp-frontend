'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Box, Chip, Grid2, Stack, Typography } from '@mui/material';
import { ArrowLeft, AlertTriangle, Users, ShieldCheck, UserCheck } from 'lucide-react';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { KpiCard } from '@/components/ui/KpiCard';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import type { FamilyOfDisciples, Soul, DiscipleMakerProfile, FamilyKpis } from '@/types/soul.types';

export default function FamilyDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const { data: fd, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.familiesOfDisciples.detail(id),
    queryFn: () => api.get<{ data: FamilyOfDisciples }>(E.familiesOfDisciples.detail(id)).then((r) => r.data.data),
    enabled: !!id,
  });

  const { data: kpis, isLoading: kpisLoading } = useQuery({
    queryKey: queryKeys.familiesOfDisciples.kpis(id),
    queryFn: () => api.get<{ data: FamilyKpis }>(E.familiesOfDisciples.kpis(id)).then((r) => r.data.data),
    enabled: !!id,
  });

  const { data: souls, isLoading: soulsLoading } = useQuery({
    queryKey: queryKeys.familiesOfDisciples.souls(id),
    queryFn: () => api.get<{ data: Soul[] }>(E.familiesOfDisciples.souls(id)).then((r) => r.data.data),
    enabled: !!id,
  });

  const { data: makers, isLoading: makersLoading } = useQuery({
    queryKey: queryKeys.familiesOfDisciples.makers(id),
    queryFn: () => api.get<{ data: DiscipleMakerProfile[] }>(E.familiesOfDisciples.makers(id)).then((r) => r.data.data),
    enabled: !!id,
  });

  const soulColumns: GridColDef<Soul>[] = [
    {
      field: 'fullName',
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
      width: 160,
      renderCell: ({ value }) => <Chip label={value} size="small" />,
    },
    {
      field: 'riskScore',
      headerName: 'Risque',
      width: 100,
      renderCell: ({ value }) => (
        <Chip
          label={value}
          size="small"
          color={value >= 40 ? 'error' : value >= 20 ? 'warning' : 'success'}
        />
      ),
    },
    {
      field: 'lastContactDate',
      headerName: 'Dernier contact',
      width: 150,
      valueFormatter: (v) => v ? new Date(v as string).toLocaleDateString('fr-FR') : '—',
    },
  ];

  const makerColumns: GridColDef<DiscipleMakerProfile>[] = [
    {
      field: 'member',
      headerName: 'Membre',
      flex: 1,
      valueGetter: (_val, row) => row.member ? `${row.member.firstName} ${row.member.lastName}` : '—',
    },
    {
      field: 'maxLoad',
      headerName: 'Charge max',
      width: 120,
    },
    {
      field: 'primarySouls',
      headerName: 'Âmes principales',
      width: 150,
      valueGetter: (_val, row) => row._count?.primarySouls ?? 0,
    },
    {
      field: 'isActive',
      headerName: 'Actif',
      width: 90,
      renderCell: ({ value }) => (
        <Chip label={value ? 'Oui' : 'Non'} size="small" color={value ? 'success' : 'default'} />
      ),
    },
  ];

  const soulsList: Soul[] = souls ?? [];
  const makersList: DiscipleMakerProfile[] = makers ?? [];

  if (isLoading) return (
    <>
      <PageHeader title="Chargement..." />
      <SectionCard><TableSkeleton rows={4} columns={2} /></SectionCard>
    </>
  );

  if (isError || !fd) return (
    <>
      <PageHeader title="Erreur" />
      <ErrorState onRetry={refetch} />
    </>
  );

  return (
    <>
      <PageHeader
        title={fd.name}
        subtitle={
          <Stack direction="row" spacing={1} alignItems="center">
            <Chip
              label={fd.status}
              size="small"
              color={fd.status === 'ACTIVE' ? 'success' : fd.status === 'DISSOLVED' ? 'error' : 'default'}
            />
            {fd.assembly && <Typography variant="body2" color="text.secondary">{fd.assembly.name}</Typography>}
            <Typography variant="body2" color="text.secondary">Objectif: {fd.goal}</Typography>
          </Stack>
        }
        actions={
          <Chip icon={<ArrowLeft size={14} />} label="Retour" onClick={() => router.back()} clickable />
        }
      />

      <Grid2 container spacing={2} mb={3}>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard label="Total âmes" value={kpis?.totalSouls ?? 0} icon={<Users size={22} />} iconBg="#3F51B5" loading={kpisLoading} />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard label="À risque" value={kpis?.atRisk ?? 0} icon={<AlertTriangle size={22} />} iconBg="#F44336" loading={kpisLoading} />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard label="Consolidés" value={kpis?.consolidated ?? 0} icon={<ShieldCheck size={22} />} iconBg="#4CAF50" loading={kpisLoading} />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard label="Accompagnateurs" value={kpis?.makers ?? 0} icon={<UserCheck size={22} />} iconBg="#FF9800" loading={kpisLoading} />
        </Grid2>
      </Grid2>

      <Stack spacing={2}>
        <SectionCard title="Âmes" noPadding>
          {soulsLoading ? (
            <Box p={2}><TableSkeleton rows={5} columns={4} /></Box>
          ) : soulsList.length === 0 ? (
            <EmptyState title="Aucune âme" description="Pas d'âmes dans cette famille." />
          ) : (
            <DataGrid
              rows={soulsList}
              columns={soulColumns}
              autoHeight
              pageSizeOptions={[10, 25]}
              initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
              disableRowSelectionOnClick
              sx={{ border: 0 }}
            />
          )}
        </SectionCard>

        <SectionCard title="Accompagnateurs" noPadding>
          {makersLoading ? (
            <Box p={2}><TableSkeleton rows={3} columns={4} /></Box>
          ) : makersList.length === 0 ? (
            <EmptyState title="Aucun accompagnateur" description="Pas d'accompagnateurs dans cette famille." />
          ) : (
            <DataGrid
              rows={makersList}
              columns={makerColumns}
              autoHeight
              pageSizeOptions={[10, 25]}
              initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
              disableRowSelectionOnClick
              sx={{ border: 0 }}
            />
          )}
        </SectionCard>
      </Stack>
    </>
  );
}
