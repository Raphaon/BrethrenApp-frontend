'use client';

import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { Box, Chip, Grid2, Stack, Typography } from '@mui/material';
import { ArrowLeft, AlertTriangle, Users, ShieldCheck, TrendingUp } from 'lucide-react';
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
import type { DiscipleMakerProfile, Soul, MakerKpis } from '@/types/soul.types';

function InfoRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <Box display="flex" gap={1} py={0.75}>
      <Typography variant="body2" color="text.secondary" minWidth={180} flexShrink={0}>{label}</Typography>
      <Typography variant="body2" fontWeight={500}>{value ?? '—'}</Typography>
    </Box>
  );
}

export default function MakerDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();

  const { data: makerData, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.discipleMakers.detail(id),
    queryFn: () => api.get<DiscipleMakerProfile>(E.discipleMakers.detail(id)),
    enabled: !!id,
  });

  const { data: kpisData, isLoading: kpisLoading } = useQuery({
    queryKey: queryKeys.discipleMakers.kpis(id),
    queryFn: () => api.get<MakerKpis>(E.discipleMakers.kpis(id)),
    enabled: !!id,
  });

  const { data: soulsData, isLoading: soulsLoading } = useQuery({
    queryKey: queryKeys.discipleMakers.souls(id),
    queryFn: () => api.get<{ items: Soul[] }>(E.discipleMakers.souls(id)),
    enabled: !!id,
  });

  const maker = makerData?.data;
  const kpis = kpisData?.data;
  const souls: Soul[] = soulsData?.data?.items ?? [];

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

  if (isLoading) return (
    <>
      <PageHeader title="Chargement..." />
      <SectionCard><TableSkeleton rows={4} columns={2} /></SectionCard>
    </>
  );

  if (isError || !maker) return (
    <>
      <PageHeader title="Erreur" />
      <ErrorState onRetry={refetch} />
    </>
  );

  const memberName = maker.member ? `${maker.member.firstName} ${maker.member.lastName}` : '—';

  return (
    <>
      <PageHeader
        title={memberName}
        subtitle={
          <Stack direction="row" spacing={1} alignItems="center">
            <Chip
              label={maker.isActive ? 'Actif' : 'Inactif'}
              size="small"
              color={maker.isActive ? 'success' : 'default'}
            />
            {maker.family && (
              <Typography variant="body2" color="text.secondary">
                {maker.family.name}
              </Typography>
            )}
          </Stack>
        }
        actions={
          <Chip icon={<ArrowLeft size={14} />} label="Retour" onClick={() => router.back()} clickable />
        }
      />

      <Grid2 container spacing={2} mb={3}>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard label="Âmes principales" value={kpis?.primarySouls ?? 0} icon={<Users size={22} />} iconBg="#3F51B5" loading={kpisLoading} />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard
            label="Charge totale"
            value={kpis ? `${kpis.totalLoad} / ${kpis.maxLoad}` : 0}
            icon={<TrendingUp size={22} />}
            iconBg="#9C27B0"
            loading={kpisLoading}
            delta={kpis ? `${kpis.loadPercentage}%` : undefined}
          />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard label="À risque" value={kpis?.atRisk ?? 0} icon={<AlertTriangle size={22} />} iconBg="#F44336" loading={kpisLoading} />
        </Grid2>
        <Grid2 size={{ xs: 12, sm: 6, md: 3 }}>
          <KpiCard label="Consolidés" value={kpis?.consolidated ?? 0} icon={<ShieldCheck size={22} />} iconBg="#4CAF50" loading={kpisLoading} />
        </Grid2>
      </Grid2>

      <Stack spacing={2}>
        <SectionCard title="Informations">
          <InfoRow label="Membre" value={memberName} />
          <InfoRow label="Téléphone" value={maker.member?.phone ?? undefined} />
          <InfoRow label="Famille de disciples" value={maker.family?.name ?? undefined} />
          <InfoRow label="Partenaire" value={maker.partner ? `${maker.partner.firstName} ${maker.partner.lastName}` : null} />
          <InfoRow label="Charge maximale" value={String(maker.maxLoad)} />
          <InfoRow label="Actif depuis" value={new Date(maker.startedAt).toLocaleDateString('fr-FR')} />
        </SectionCard>

        <SectionCard title="Âmes suivies" noPadding>
          {soulsLoading ? (
            <Box p={2}><TableSkeleton rows={5} columns={4} /></Box>
          ) : souls.length === 0 ? (
            <EmptyState title="Aucune âme" description="Cet accompagnateur n'a pas d'âmes assignées." />
          ) : (
            <DataGrid
              rows={souls}
              columns={soulColumns}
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
