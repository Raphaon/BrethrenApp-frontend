'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Box, Button, Chip, MenuItem, Stack, TextField, Typography, IconButton, Tooltip,
  Menu, ListItemIcon,
} from '@mui/material';
import {
  Plus, Search, MoreVertical, Play, Pause, Copy, Trash2, BarChart2, Eye,
} from 'lucide-react';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { CampaignForm } from '@/features/portal/components/CampaignForm';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import type { PublicCampaign, CampaignStatus, CampaignType } from '@/types/portal.types';

const TYPE_LABELS: Record<CampaignType, string> = {
  DONATION: 'Don', VISITOR_REGISTRATION: 'Visiteur', PRAYER_REQUEST: 'Prière',
  EVENT_REGISTRATION: 'Événement', VOLUNTEER_SIGNUP: 'Bénévolat',
  MINISTRY_JOIN: 'Ministère', CONTACT_REQUEST: 'Contact', CHECKIN: 'Check-in', CUSTOM: 'Custom',
};

const STATUS_COLOR: Record<CampaignStatus, 'success' | 'warning' | 'default' | 'error' | 'info'> = {
  ACTIVE: 'success', DRAFT: 'default', PAUSED: 'warning', EXPIRED: 'error', ARCHIVED: 'default',
};

const STATUS_LABELS: Record<CampaignStatus, string> = {
  ACTIVE: 'Active', DRAFT: 'Brouillon', PAUSED: 'Suspendue', EXPIRED: 'Expirée', ARCHIVED: 'Archivée',
};

function CampaignRowActions({ campaign, onRefresh }: { campaign: PublicCampaign; onRefresh: () => void }) {
  const router = useRouter();
  const qc = useQueryClient();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  const activate = useMutation({
    mutationFn: () => api.post(E.publicCampaigns.activate(campaign.id)),
    onSuccess: () => { qc.invalidateQueries({ queryKey: queryKeys.publicCampaigns.list() }); onRefresh(); },
  });

  const duplicate = useMutation({
    mutationFn: () => api.post(E.publicCampaigns.duplicate(campaign.id)),
    onSuccess: () => { qc.invalidateQueries({ queryKey: queryKeys.publicCampaigns.list() }); onRefresh(); },
  });

  const archive = useMutation({
    mutationFn: () => api.delete(E.publicCampaigns.delete(campaign.id)),
    onSuccess: () => { qc.invalidateQueries({ queryKey: queryKeys.publicCampaigns.list() }); onRefresh(); },
  });

  return (
    <>
      <IconButton size="small" onClick={e => setAnchor(e.currentTarget)}><MoreVertical size={16} /></IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        <MenuItem onClick={() => { router.push(`/portail/campagnes/${campaign.id}`); setAnchor(null); }}>
          <ListItemIcon><Eye size={16} /></ListItemIcon>Voir le détail
        </MenuItem>
        <MenuItem onClick={() => { router.push(`/portail/campagnes/${campaign.id}#analytics`); setAnchor(null); }}>
          <ListItemIcon><BarChart2 size={16} /></ListItemIcon>Analytics
        </MenuItem>
        <MenuItem onClick={() => { activate.mutate(); setAnchor(null); }} disabled={campaign.status === 'ARCHIVED'}>
          <ListItemIcon>{campaign.status === 'ACTIVE' ? <Pause size={16} /> : <Play size={16} />}</ListItemIcon>
          {campaign.status === 'ACTIVE' ? 'Suspendre' : 'Activer'}
        </MenuItem>
        <MenuItem onClick={() => { duplicate.mutate(); setAnchor(null); }}>
          <ListItemIcon><Copy size={16} /></ListItemIcon>Dupliquer
        </MenuItem>
        <MenuItem onClick={() => { archive.mutate(); setAnchor(null); }} sx={{ color: 'error.main' }}>
          <ListItemIcon><Trash2 size={16} color="red" /></ListItemIcon>Archiver
        </MenuItem>
      </Menu>
    </>
  );
}

export default function CampagnesPage() {
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filters = {
    ...(search       ? { search }        : {}),
    ...(typeFilter   ? { type: typeFilter }   : {}),
    ...(statusFilter ? { status: statusFilter } : {}),
  };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.publicCampaigns.list(filters),
    queryFn: () => api.get<{ data: PublicCampaign[] }>(E.publicCampaigns.list, { params: filters }).then(r => r.data.data),
  });

  const campaigns: PublicCampaign[] = data ?? [];

  const columns: GridColDef<PublicCampaign>[] = [
    {
      field: 'title', headerName: 'Campagne', flex: 2,
      renderCell: ({ row }) => (
        <Stack>
          <Typography
            variant="body2" fontWeight={600} sx={{ cursor: 'pointer', color: 'primary.main' }}
            onClick={() => router.push(`/portail/campagnes/${row.id}`)}
          >{row.title}</Typography>
          <Typography variant="caption" color="text.secondary">{TYPE_LABELS[row.type]}</Typography>
        </Stack>
      ),
    },
    {
      field: 'status', headerName: 'Statut', width: 120,
      renderCell: ({ value }) => <Chip label={STATUS_LABELS[value as CampaignStatus]} color={STATUS_COLOR[value as CampaignStatus]} size="small" />,
    },
    { field: 'submissions', headerName: 'Soumissions', width: 120, valueGetter: (_val: unknown, row: PublicCampaign) => row._count?.submissions ?? 0 },
    { field: 'links', headerName: 'Liens', width: 80, valueGetter: (_val: unknown, row: PublicCampaign) => row._count?.links ?? 0 },
    {
      field: 'createdAt', headerName: 'Créée le', width: 130,
      valueFormatter: (v: string) => v ? new Date(v).toLocaleDateString('fr-FR') : '',
    },
    {
      field: 'actions', headerName: '', width: 60, sortable: false,
      renderCell: ({ row }) => <CampaignRowActions campaign={row} onRefresh={() => refetch()} />,
    },
  ];

  if (isError) return <ErrorState onRetry={refetch} />;

  return (
    <Box>
      <PageHeader
        title="Campagnes"
        subtitle="Créez et gérez vos campagnes publiques"
        actions={
          <Button variant="contained" startIcon={<Plus size={16} />} onClick={() => setDrawerOpen(true)}>
            Nouvelle campagne
          </Button>
        }
      />

      <SectionCard>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={2}>
          <TextField
            placeholder="Rechercher une campagne..."
            size="small"
            value={search}
            onChange={e => setSearch(e.target.value)}
            InputProps={{ startAdornment: <Search size={16} style={{ marginRight: 8, color: '#aaa' }} /> }}
            sx={{ flex: 1 }}
          />
          <TextField select size="small" value={typeFilter} onChange={e => setTypeFilter(e.target.value)} sx={{ minWidth: 180 }} label="Type">
            <MenuItem value="">Tous les types</MenuItem>
            {Object.entries(TYPE_LABELS).map(([v, l]) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
          </TextField>
          <TextField select size="small" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} sx={{ minWidth: 160 }} label="Statut">
            <MenuItem value="">Tous les statuts</MenuItem>
            {Object.entries(STATUS_LABELS).map(([v, l]) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
          </TextField>
        </Stack>

        {isLoading ? (
          <TableSkeleton rows={5} columns={5} />
        ) : !campaigns.length ? (
          <EmptyState
            title="Aucune campagne"
            description="Créez votre première campagne publique pour commencer."
            action={<Button variant="contained" startIcon={<Plus size={16} />} onClick={() => setDrawerOpen(true)}>Créer une campagne</Button>}
          />
        ) : (
          <DataGrid
            rows={campaigns}
            columns={columns}
            autoHeight
            disableRowSelectionOnClick
            pageSizeOptions={[10, 25, 50]}
            initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
            sx={{ border: 'none', '& .MuiDataGrid-cell': { py: 1.5 } }}
          />
        )}
      </SectionCard>

      <FormDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Nouvelle campagne">
        <CampaignForm onSuccess={() => { setDrawerOpen(false); refetch(); }} />
      </FormDrawer>
    </Box>
  );
}
