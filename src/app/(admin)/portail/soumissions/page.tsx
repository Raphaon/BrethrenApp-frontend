'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Box, Chip, MenuItem, Stack, TextField, Typography,
} from '@mui/material';
import { Search } from 'lucide-react';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import type { PublicCampaign, PublicSubmission, SubmissionStatus } from '@/types/portal.types';

const STATUS_LABELS: Record<SubmissionStatus, string> = {
  RECEIVED: 'Reçue', PROCESSING: 'En cours', PROCESSED: 'Traitée', FAILED: 'Échouée', SPAM: 'Spam',
};

const STATUS_COLOR: Record<SubmissionStatus, 'success' | 'warning' | 'default' | 'error' | 'info'> = {
  RECEIVED: 'info', PROCESSING: 'warning', PROCESSED: 'success', FAILED: 'error', SPAM: 'default',
};

export default function SoumissionsPage() {
  const [campaignFilter, setCampaignFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const { data: campaigns } = useQuery({
    queryKey: queryKeys.publicCampaigns.list(),
    queryFn: () => api.get<{ data: PublicCampaign[] }>(E.publicCampaigns.list).then(r => r.data.data),
  });

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.publicCampaigns.submissions(campaignFilter || 'all', { status: statusFilter }),
    queryFn: () => {
      if (!campaignFilter) return Promise.resolve([]);
      return api.get<{ data: PublicSubmission[] }>(
        E.publicCampaigns.submissions(campaignFilter),
        { params: statusFilter ? { status: statusFilter } : {} }
      ).then(r => r.data.data);
    },
    enabled: !!campaignFilter,
  });

  const submissions: PublicSubmission[] = data ?? [];

  const columns: GridColDef<PublicSubmission>[] = [
    {
      field: 'submitter',
      headerName: 'Soumetteur',
      flex: 1.5,
      valueGetter: (_v: unknown, row: PublicSubmission) => {
        const p = row.payload as { firstName?: string; lastName?: string; email?: string };
        return p.firstName ? `${p.firstName} ${p.lastName ?? ''}` : p.email ?? 'Anonyme';
      },
    },
    {
      field: 'source',
      headerName: 'Source',
      width: 130,
      valueGetter: (_v: unknown, row: PublicSubmission) => row.publicLink?.source ?? '—',
    },
    {
      field: 'status',
      headerName: 'Statut',
      width: 120,
      renderCell: ({ value }) => (
        <Chip label={STATUS_LABELS[value as SubmissionStatus] ?? value} color={STATUS_COLOR[value as SubmissionStatus] ?? 'default'} size="small" />
      ),
    },
    {
      field: 'submittedAt',
      headerName: 'Date',
      width: 150,
      valueFormatter: (v: string) => v ? new Date(v).toLocaleString('fr-FR') : '',
    },
  ];

  if (isError) return <ErrorState onRetry={refetch} />;

  return (
    <Box>
      <PageHeader title="Soumissions" subtitle="Toutes les soumissions reçues depuis vos formulaires publics" />

      <SectionCard>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={2}>
          <TextField
            select
            label="Campagne"
            value={campaignFilter}
            onChange={e => setCampaignFilter(e.target.value)}
            sx={{ minWidth: 240 }}
            size="small"
          >
            <MenuItem value=""><em>Sélectionner une campagne</em></MenuItem>
            {(campaigns ?? []).map(c => <MenuItem key={c.id} value={c.id}>{c.title}</MenuItem>)}
          </TextField>
          <TextField
            select
            label="Statut"
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            sx={{ minWidth: 160 }}
            size="small"
          >
            <MenuItem value="">Tous les statuts</MenuItem>
            {Object.entries(STATUS_LABELS).map(([v, l]) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
          </TextField>
        </Stack>

        {!campaignFilter ? (
          <Typography color="text.secondary" align="center" py={6}>
            Sélectionnez une campagne pour voir ses soumissions
          </Typography>
        ) : isLoading ? (
          <TableSkeleton rows={5} columns={4} />
        ) : (
          <DataGrid
            rows={submissions}
            columns={columns}
            autoHeight
            disableRowSelectionOnClick
            pageSizeOptions={[10, 25, 50]}
            initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
            sx={{ border: 'none' }}
            getRowId={r => r.id}
          />
        )}
      </SectionCard>
    </Box>
  );
}
