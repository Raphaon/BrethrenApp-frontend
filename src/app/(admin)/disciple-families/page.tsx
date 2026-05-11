'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Box, Chip, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import type { FamilyOfDisciples, FDStatus } from '@/types/soul.types';
import { useRouter } from 'next/navigation';

const fdStatusColor: Record<FDStatus, 'success' | 'default' | 'error'> = {
  ACTIVE: 'success',
  INACTIVE: 'default',
  DISSOLVED: 'error',
};

export default function DiscipoleFamiliesPage() {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<string>('');

  const filters = statusFilter ? { status: statusFilter } : {};

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.familiesOfDisciples.list(filters),
    queryFn: () => api.get<{ data: FamilyOfDisciples[] }>(E.familiesOfDisciples.list, { params: filters }).then((r) => r.data.data),
  });

  const families: FamilyOfDisciples[] = data ?? [];

  const columns: GridColDef<FamilyOfDisciples>[] = [
    {
      field: 'name',
      headerName: 'Nom',
      flex: 1,
      renderCell: ({ row }) => (
        <Typography
          variant="body2"
          sx={{ cursor: 'pointer', color: 'primary.main', fontWeight: 600 }}
          onClick={() => router.push(`/disciple-families/${row.id}`)}
        >
          {row.name}
        </Typography>
      ),
    },
    {
      field: 'status',
      headerName: 'Statut',
      width: 120,
      renderCell: ({ value }) => (
        <Chip label={value} size="small" color={fdStatusColor[value as FDStatus] ?? 'default'} />
      ),
    },
    {
      field: 'assembly',
      headerName: 'Assemblée',
      width: 160,
      valueGetter: (_val, row) => row.assembly?.name ?? '—',
    },
    {
      field: 'leader',
      headerName: 'Responsable',
      width: 180,
      valueGetter: (_val, row) => row.leader ? `${row.leader.firstName} ${row.leader.lastName}` : '—',
    },
    {
      field: 'souls',
      headerName: 'Âmes',
      width: 80,
      valueGetter: (_val, row) => row._count?.souls ?? 0,
    },
    {
      field: 'makers',
      headerName: 'Accompagnateurs',
      width: 150,
      valueGetter: (_val, row) => row._count?.makers ?? 0,
    },
    {
      field: 'goal',
      headerName: 'Objectif',
      width: 100,
    },
  ];

  return (
    <>
      <PageHeader
        title="Familles de disciples"
        subtitle="Liste des familles de disciples actives"
      />

      <SectionCard noPadding>
        <Box p={2}>
          <Stack direction="row" spacing={2}>
            <TextField
              select
              size="small"
              label="Statut"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              sx={{ minWidth: 160 }}
            >
              <MenuItem value="">Tous</MenuItem>
              <MenuItem value="ACTIVE">Actif</MenuItem>
              <MenuItem value="INACTIVE">Inactif</MenuItem>
              <MenuItem value="DISSOLVED">Dissous</MenuItem>
            </TextField>
          </Stack>
        </Box>

        {isLoading ? (
          <Box p={2}><TableSkeleton rows={6} columns={7} /></Box>
        ) : isError ? (
          <ErrorState onRetry={refetch} />
        ) : families.length === 0 ? (
          <EmptyState title="Aucune famille trouvée" description="Aucune famille de disciples ne correspond aux filtres." />
        ) : (
          <DataGrid
            rows={families}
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
