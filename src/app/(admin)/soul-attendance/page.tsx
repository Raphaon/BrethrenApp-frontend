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
import type { SoulCulteAttendance, SoulAttendanceStatus } from '@/types/soul.types';
import { useRouter } from 'next/navigation';

const attendanceColorMap: Record<SoulAttendanceStatus, 'success' | 'error' | 'warning' | 'info'> = {
  PRESENT: 'success',
  ABSENT: 'error',
  LATE: 'warning',
  EXCUSED: 'info',
};

export default function SoulAttendancePage() {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [dateFrom, setDateFrom] = useState<string>('');
  const [dateTo, setDateTo] = useState<string>('');

  const filters = {
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(dateFrom ? { dateFrom } : {}),
    ...(dateTo ? { dateTo } : {}),
  };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.soulAttendance.list(filters),
    queryFn: () => api.get<{ data: SoulCulteAttendance[] }>(E.soulAttendance.list, { params: filters }).then((r) => r.data.data),
  });

  const records: SoulCulteAttendance[] = data ?? [];

  const columns: GridColDef<SoulCulteAttendance>[] = [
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
      field: 'culteDate',
      headerName: 'Date culte',
      width: 130,
      valueFormatter: (v) => v ? new Date(v as string).toLocaleDateString('fr-FR') : '—',
    },
    {
      field: 'status',
      headerName: 'Statut',
      width: 120,
      renderCell: ({ value }) => (
        <Chip
          label={value}
          size="small"
          color={attendanceColorMap[value as SoulAttendanceStatus] ?? 'default'}
        />
      ),
    },
    {
      field: 'absenceReason',
      headerName: 'Raison absence',
      width: 180,
      valueFormatter: (v) => (v as string) ?? '—',
    },
    {
      field: 'promisedToCome',
      headerName: 'Promesse',
      width: 110,
      renderCell: ({ value }) => (
        <Chip label={value ? 'Oui' : 'Non'} size="small" color={value ? 'info' : 'default'} variant="outlined" />
      ),
    },
    {
      field: 'recordedBy',
      headerName: 'Enregistré par',
      width: 180,
      valueGetter: (_val, row) => row.recordedBy ? `${row.recordedBy.firstName} ${row.recordedBy.lastName}` : '—',
    },
  ];

  return (
    <>
      <PageHeader
        title="Présences aux cultes"
        subtitle="Suivi des présences des âmes aux cultes"
      />

      <SectionCard noPadding>
        <Box p={2}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} flexWrap="wrap">
            <TextField
              select
              size="small"
              label="Statut"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              sx={{ minWidth: 140 }}
            >
              <MenuItem value="">Tous</MenuItem>
              <MenuItem value="PRESENT">Présent</MenuItem>
              <MenuItem value="ABSENT">Absent</MenuItem>
              <MenuItem value="LATE">En retard</MenuItem>
              <MenuItem value="EXCUSED">Excusé</MenuItem>
            </TextField>
            <TextField
              size="small"
              type="date"
              label="Du"
              value={dateFrom}
              onChange={(e) => setDateFrom(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
            <TextField
              size="small"
              type="date"
              label="Au"
              value={dateTo}
              onChange={(e) => setDateTo(e.target.value)}
              InputLabelProps={{ shrink: true }}
            />
          </Stack>
        </Box>

        {isLoading ? (
          <Box p={2}><TableSkeleton rows={8} columns={6} /></Box>
        ) : isError ? (
          <ErrorState onRetry={refetch} />
        ) : records.length === 0 ? (
          <EmptyState title="Aucune présence" description="Aucun enregistrement de présence trouvé." />
        ) : (
          <DataGrid
            rows={records}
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
