'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Box, Button, Chip, MenuItem, Stack, TextField, Typography,
} from '@mui/material';
import { Plus, Search } from 'lucide-react';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { SoulForm } from '@/features/souls/components/SoulForm';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import type { Soul, SoulStatus } from '@/types/soul.types';
import { useRouter } from 'next/navigation';

const STATUS_LABELS: Record<string, string> = {
  NEW: 'Nouveau', CONTACTED: 'Contacté', FOLLOWING_UP: 'En suivi',
  INTEGRATED: 'Intégré', INACTIVE: 'Inactif', ASSIGNED: 'Affecté',
  VISITED: 'Visité', RETURNED_ONCE: 'Retourné 1x', RETURNED_TWICE: 'Retourné 2x',
  IN_FD: 'En FD', IN_FOUNDATION: 'Fondation', CONSOLIDATED: 'Consolidé',
  ACTIVE_MEMBER: 'Membre actif', SERVING: 'En service', DISCIPLE_MAKER_TRAINEE: 'Stagiaire FD',
  DISCIPLE_MAKER: 'Faiseur', AT_RISK: 'À risque', TASK_FORCE: 'Task Force',
  LOST: 'Perdu', ARCHIVED: 'Archivé',
};

const statusColorMap: Record<string, 'default' | 'error' | 'warning' | 'success' | 'info' | 'primary'> = {
  NEW: 'info', CONTACTED: 'info', FOLLOWING_UP: 'primary', ASSIGNED: 'primary',
  VISITED: 'primary', RETURNED_ONCE: 'primary', RETURNED_TWICE: 'primary',
  IN_FD: 'primary', IN_FOUNDATION: 'primary', CONSOLIDATED: 'success',
  ACTIVE_MEMBER: 'success', SERVING: 'success', DISCIPLE_MAKER: 'success',
  DISCIPLE_MAKER_TRAINEE: 'success', AT_RISK: 'error', TASK_FORCE: 'error',
  LOST: 'error', ARCHIVED: 'default', INACTIVE: 'default', INTEGRATED: 'primary',
};

const SOUL_STATUSES: SoulStatus[] = [
  'NEW', 'CONTACTED', 'FOLLOWING_UP', 'INTEGRATED', 'INACTIVE', 'ASSIGNED', 'VISITED',
  'RETURNED_ONCE', 'RETURNED_TWICE', 'IN_FD', 'IN_FOUNDATION', 'CONSOLIDATED',
  'ACTIVE_MEMBER', 'SERVING', 'DISCIPLE_MAKER_TRAINEE', 'DISCIPLE_MAKER',
  'AT_RISK', 'TASK_FORCE', 'LOST', 'ARCHIVED',
];

export default function SoulsPage() {
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [typeFilter, setTypeFilter] = useState<string>('');

  const filters = {
    ...(search ? { search } : {}),
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(typeFilter ? { soulType: typeFilter } : {}),
  };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.souls.list(filters),
    queryFn: () => api.get<{ data: Soul[] }>(E.souls.list, { params: filters }).then((r) => r.data.data),
  });

  const souls: Soul[] = data ?? [];

  const columns: GridColDef<Soul>[] = [
    {
      field: 'fullName',
      headerName: 'Nom complet',
      flex: 1,
      valueGetter: (_val: unknown, row: Soul) => `${row.firstName} ${row.lastName}`,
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
      renderCell: ({ value }) => (
        <Chip
          label={STATUS_LABELS[value as string] ?? value}
          size="small"
          color={statusColorMap[value as SoulStatus] ?? 'default'}
        />
      ),
    },
    {
      field: 'soulType',
      headerName: 'Type',
      width: 80,
      renderCell: ({ value }) => (
        <Chip label={value} size="small" variant="outlined" color={value === 'NC' ? 'success' : 'default'} />
      ),
    },
    {
      field: 'riskScore',
      headerName: 'Risque',
      width: 90,
      renderCell: ({ value }) => (
        <Chip
          label={value}
          size="small"
          color={(value as number) >= 40 ? 'error' : (value as number) >= 20 ? 'warning' : 'success'}
        />
      ),
    },
    {
      field: 'assembly',
      headerName: 'Assemblée',
      width: 160,
      valueGetter: (_val: unknown, row: Soul) => row.assembly?.name ?? '—',
    },
    {
      field: 'lastContactDate',
      headerName: 'Dernier contact',
      width: 150,
      valueFormatter: (value) => value ? new Date(value as string).toLocaleDateString('fr-FR') : '—',
    },
  ];

  return (
    <>
      <PageHeader
        title="Âmes"
        subtitle="Liste de toutes les âmes suivies"
        actions={
          <Button variant="contained" startIcon={<Plus size={16} />} onClick={() => setDrawerOpen(true)}>
            Nouvelle âme
          </Button>
        }
      />

      <SectionCard noPadding>
        <Box p={2}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField
              size="small"
              placeholder="Rechercher..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{ startAdornment: <Search size={16} style={{ marginRight: 6, opacity: 0.5 }} /> }}
              sx={{ minWidth: 220 }}
            />
            <TextField
              select size="small" label="Statut" value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)} sx={{ minWidth: 160 }}
            >
              <MenuItem value="">Tous</MenuItem>
              {SOUL_STATUSES.map((s) => (
                <MenuItem key={s} value={s}>{STATUS_LABELS[s] ?? s}</MenuItem>
              ))}
            </TextField>
            <TextField
              select size="small" label="Type" value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)} sx={{ minWidth: 120 }}
            >
              <MenuItem value="">Tous</MenuItem>
              <MenuItem value="NA">NA</MenuItem>
              <MenuItem value="NC">NC</MenuItem>
            </TextField>
          </Stack>
        </Box>

        {isLoading ? (
          <Box p={2}><TableSkeleton rows={8} columns={6} /></Box>
        ) : isError ? (
          <ErrorState onRetry={refetch} />
        ) : souls.length === 0 ? (
          <EmptyState title="Aucune âme trouvée" description="Modifiez vos filtres ou ajoutez une nouvelle âme." />
        ) : (
          <DataGrid
            rows={souls}
            columns={columns}
            autoHeight
            pageSizeOptions={[10, 25, 50]}
            initialState={{ pagination: { paginationModel: { pageSize: 25 } } }}
            disableRowSelectionOnClick
            sx={{ border: 0 }}
          />
        )}
      </SectionCard>

      <FormDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title="Nouvelle âme"
      >
        <SoulForm
          onSuccess={() => setDrawerOpen(false)}
          onCancel={() => setDrawerOpen(false)}
        />
      </FormDrawer>
    </>
  );
}
