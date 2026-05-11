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
import type { RecoveryCase, RecoveryCaseStatus } from '@/types/soul.types';
import { useRouter } from 'next/navigation';

const caseStatusColor: Record<RecoveryCaseStatus, 'warning' | 'info' | 'default' | 'success'> = {
  OPEN: 'warning',
  IN_PROGRESS: 'info',
  RESOLVED: 'success',
  CLOSED: 'default',
};

export default function RecoveryCasesPage() {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<string>('');

  const filters = statusFilter ? { status: statusFilter } : {};

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.recoveryCases.list(filters),
    queryFn: () => api.get<{ data: RecoveryCase[] }>(E.recoveryCases.list, { params: filters }).then((r) => r.data.data),
  });

  const cases: RecoveryCase[] = data ?? [];

  const columns: GridColDef<RecoveryCase>[] = [
    {
      field: 'soul',
      headerName: 'Âme',
      flex: 1,
      valueGetter: (_val, row) => row.soul ? `${row.soul.firstName} ${row.soul.lastName}` : '—',
      renderCell: ({ row }) => row.soul ? (
        <Typography
          variant="body2"
          sx={{ cursor: 'pointer', color: 'primary.main', fontWeight: 600 }}
          onClick={() => router.push(`/souls/${row.soulId}`)}
        >
          {row.soul.firstName} {row.soul.lastName}
        </Typography>
      ) : <Typography variant="body2">—</Typography>,
    },
    {
      field: 'reason',
      headerName: 'Raison',
      flex: 1,
    },
    {
      field: 'status',
      headerName: 'Statut',
      width: 130,
      renderCell: ({ value }) => (
        <Chip
          label={value}
          size="small"
          color={caseStatusColor[value as RecoveryCaseStatus] ?? 'default'}
        />
      ),
    },
    {
      field: 'decision',
      headerName: 'Décision',
      width: 150,
      valueFormatter: (v) => (v as string) ?? '—',
    },
    {
      field: 'openedAt',
      headerName: 'Ouvert le',
      width: 130,
      valueFormatter: (v) => v ? new Date(v as string).toLocaleDateString('fr-FR') : '—',
    },
    {
      field: 'assignedTo',
      headerName: 'Assigné à',
      width: 180,
      valueGetter: (_val, row) => row.assignedTo ? `${row.assignedTo.firstName} ${row.assignedTo.lastName}` : '—',
    },
    {
      field: 'closedAt',
      headerName: 'Clôturé le',
      width: 130,
      valueFormatter: (v) => v ? new Date(v as string).toLocaleDateString('fr-FR') : '—',
    },
  ];

  return (
    <>
      <PageHeader
        title="Cellule de crise (Recovery)"
        subtitle="Gestion des cas de récupération des âmes"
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
              <MenuItem value="OPEN">Ouvert</MenuItem>
              <MenuItem value="IN_PROGRESS">En cours</MenuItem>
              <MenuItem value="RESOLVED">Résolu</MenuItem>
              <MenuItem value="CLOSED">Clôturé</MenuItem>
            </TextField>
          </Stack>
        </Box>

        {isLoading ? (
          <Box p={2}><TableSkeleton rows={6} columns={7} /></Box>
        ) : isError ? (
          <ErrorState onRetry={refetch} />
        ) : cases.length === 0 ? (
          <EmptyState title="Aucun cas" description="Aucun cas de récupération en cours." />
        ) : (
          <DataGrid
            rows={cases}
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
