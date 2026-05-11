'use client';

import { useQuery } from '@tanstack/react-query';
import { Box, Chip, Typography } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import type { DiscipleMakerProfile } from '@/types/soul.types';
import { useRouter } from 'next/navigation';

export default function DiscipoleMakersPage() {
  const router = useRouter();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.discipleMakers.list(),
    queryFn: () => api.get<{ data: DiscipleMakerProfile[] }>(E.discipleMakers.list).then((r) => r.data.data),
  });

  const makers: DiscipleMakerProfile[] = data ?? [];

  const columns: GridColDef<DiscipleMakerProfile>[] = [
    {
      field: 'member',
      headerName: 'Membre',
      flex: 1,
      valueGetter: (_val, row) => row.member ? `${row.member.firstName} ${row.member.lastName}` : '—',
      renderCell: ({ row }) => (
        <Typography
          variant="body2"
          sx={{ cursor: 'pointer', color: 'primary.main', fontWeight: 600 }}
          onClick={() => router.push(`/disciple-makers/${row.id}`)}
        >
          {row.member ? `${row.member.firstName} ${row.member.lastName}` : '—'}
        </Typography>
      ),
    },
    {
      field: 'family',
      headerName: 'Famille',
      width: 180,
      valueGetter: (_val, row) => row.family?.name ?? '—',
    },
    {
      field: 'maxLoad',
      headerName: 'Charge max',
      width: 120,
    },
    {
      field: 'primarySouls',
      headerName: 'Âmes (principal)',
      width: 150,
      valueGetter: (_val, row) => row._count?.primarySouls ?? 0,
    },
    {
      field: 'secondarySouls',
      headerName: 'Âmes (second.)',
      width: 150,
      valueGetter: (_val, row) => row._count?.secondarySouls ?? 0,
    },
    {
      field: 'isActive',
      headerName: 'Statut',
      width: 100,
      renderCell: ({ value }) => (
        <Chip label={value ? 'Actif' : 'Inactif'} size="small" color={value ? 'success' : 'default'} />
      ),
    },
    {
      field: 'startedAt',
      headerName: 'Depuis',
      width: 120,
      valueFormatter: (v) => v ? new Date(v as string).toLocaleDateString('fr-FR') : '—',
    },
  ];

  return (
    <>
      <PageHeader
        title="Accompagnateurs (Disciple Makers)"
        subtitle="Liste des accompagnateurs de la Mission"
      />

      <SectionCard noPadding>
        {isLoading ? (
          <Box p={2}><TableSkeleton rows={6} columns={6} /></Box>
        ) : isError ? (
          <ErrorState onRetry={refetch} />
        ) : makers.length === 0 ? (
          <EmptyState title="Aucun accompagnateur" description="Aucun disciple maker enregistré." />
        ) : (
          <DataGrid
            rows={makers}
            columns={columns}
            autoHeight
            pageSizeOptions={[10, 25, 50]}
            initialState={{ pagination: { paginationModel: { pageSize: 25 } } }}
            disableRowSelectionOnClick
            sx={{ border: 0 }}
          />
        )}
      </SectionCard>
    </>
  );
}
