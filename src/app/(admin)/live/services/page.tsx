'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Box, Button, Chip, MenuItem, Stack, TextField, Typography, IconButton, Menu, ListItemIcon,
} from '@mui/material';
import {
  Plus, Search, MoreVertical, Play, Pause, Trash2, Eye, Copy, Radio,
} from 'lucide-react';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { useRouter } from 'next/navigation';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { LiveServiceForm } from '@/features/live/components/LiveServiceForm';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import type { LiveService, LiveServiceStatus, LiveServiceType } from '@/types/live.types';

const STATUS_COLOR: Record<LiveServiceStatus, 'error' | 'success' | 'warning' | 'default' | 'info'> = {
  LIVE: 'error', SCHEDULED: 'info', READY: 'success', DRAFT: 'default',
  ENDED: 'default', CANCELLED: 'default', ARCHIVED: 'default',
};
const STATUS_LABELS: Record<LiveServiceStatus, string> = {
  LIVE: '🔴 En direct', SCHEDULED: 'Planifié', READY: 'Prêt',
  DRAFT: 'Brouillon', ENDED: 'Terminé', CANCELLED: 'Annulé', ARCHIVED: 'Archivé',
};
const TYPE_LABELS: Record<LiveServiceType, string> = {
  SUNDAY_SERVICE: 'Culte dominical', PRAYER: 'Prière', CONFERENCE: 'Conférence',
  SEMINAR: 'Séminaire', YOUTH: 'Jeunesse', SPECIAL: 'Spécial', OTHER: 'Autre',
};

function ServiceRowMenu({ service, onRefresh }: { service: LiveService; onRefresh: () => void }) {
  const router = useRouter();
  const qc = useQueryClient();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);

  const publish = useMutation({
    mutationFn: () => api.post(E.live.publish(service.id)),
    onSuccess: () => { qc.invalidateQueries({ queryKey: queryKeys.live.services() }); onRefresh(); },
  });
  const del = useMutation({
    mutationFn: () => api.delete(E.live.service(service.id)),
    onSuccess: () => { qc.invalidateQueries({ queryKey: queryKeys.live.services() }); onRefresh(); },
  });

  return (
    <>
      <IconButton size="small" onClick={e => setAnchor(e.currentTarget)}><MoreVertical size={16} /></IconButton>
      <Menu anchorEl={anchor} open={Boolean(anchor)} onClose={() => setAnchor(null)}>
        <MenuItem onClick={() => { router.push(`/live/services/${service.id}`); setAnchor(null); }}>
          <ListItemIcon><Eye size={16} /></ListItemIcon>Détail / Régie
        </MenuItem>
        {['DRAFT','SCHEDULED'].includes(service.status) && (
          <MenuItem onClick={() => { publish.mutate(); setAnchor(null); }}>
            <ListItemIcon><Play size={16} /></ListItemIcon>Publier
          </MenuItem>
        )}
        <MenuItem onClick={() => { del.mutate(); setAnchor(null); }} sx={{ color: 'error.main' }}>
          <ListItemIcon><Trash2 size={16} color="red" /></ListItemIcon>Archiver
        </MenuItem>
      </Menu>
    </>
  );
}

export default function LiveServicesPage() {
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');

  const filters = {
    ...(search       ? { search }              : {}),
    ...(statusFilter ? { status: statusFilter } : {}),
    ...(typeFilter   ? { type: typeFilter }     : {}),
  };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.live.services(filters),
    queryFn: () => api.get<{ data: LiveService[] }>(E.live.services, { params: filters }).then(r => r.data.data),
  });

  const services: LiveService[] = data ?? [];

  const columns: GridColDef<LiveService>[] = [
    {
      field: 'title', headerName: 'Titre', flex: 2,
      renderCell: ({ row }) => (
        <Stack>
          <Typography variant="body2" fontWeight={600} sx={{ cursor: 'pointer', color: 'primary.main' }}
            onClick={() => router.push(`/live/services/${row.id}`)}>{row.title}</Typography>
          <Typography variant="caption" color="text.secondary">
            {row.assembly?.name} · {TYPE_LABELS[row.type]}
          </Typography>
        </Stack>
      ),
    },
    {
      field: 'status', headerName: 'Statut', width: 130,
      renderCell: ({ value }) => <Chip label={STATUS_LABELS[value as LiveServiceStatus]} color={STATUS_COLOR[value as LiveServiceStatus]} size="small" />,
    },
    {
      field: 'scheduledStartAt', headerName: 'Planifié', width: 160,
      valueFormatter: (v: string) => v ? new Date(v).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : '—',
    },
    { field: 'viewCount', headerName: 'Vues', width: 80, type: 'number' },
    {
      field: 'actions', headerName: '', width: 60, sortable: false,
      renderCell: ({ row }) => <ServiceRowMenu service={row} onRefresh={refetch} />,
    },
  ];

  if (isError) return <ErrorState onRetry={refetch} />;

  return (
    <Box>
      <PageHeader
        title="Cultes live"
        subtitle="Planifiez et gérez vos diffusions en ligne"
        actions={
          <Button variant="contained" startIcon={<Plus size={16} />} onClick={() => setDrawerOpen(true)}>
            Nouveau live
          </Button>
        }
      />

      <SectionCard>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={2}>
          <TextField placeholder="Rechercher..." size="small" value={search} onChange={e => setSearch(e.target.value)}
            InputProps={{ startAdornment: <Search size={16} style={{ marginRight: 8, color: '#aaa' }} /> }} sx={{ flex: 1 }} />
          <TextField select size="small" value={statusFilter} onChange={e => setStatusFilter(e.target.value)} sx={{ minWidth: 150 }} label="Statut">
            <MenuItem value="">Tous</MenuItem>
            {Object.entries(STATUS_LABELS).map(([v, l]) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
          </TextField>
          <TextField select size="small" value={typeFilter} onChange={e => setTypeFilter(e.target.value)} sx={{ minWidth: 160 }} label="Type">
            <MenuItem value="">Tous</MenuItem>
            {Object.entries(TYPE_LABELS).map(([v, l]) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
          </TextField>
        </Stack>

        {isLoading ? <TableSkeleton rows={5} columns={5} /> :
         !services.length ? (
          <EmptyState title="Aucun live" description="Créez votre premier culte en ligne."
            action={<Button variant="contained" startIcon={<Radio size={16} />} onClick={() => setDrawerOpen(true)}>Créer un live</Button>} />
        ) : (
          <DataGrid rows={services} columns={columns} autoHeight disableRowSelectionOnClick
            pageSizeOptions={[10, 25, 50]} initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
            sx={{ border: 'none', '& .MuiDataGrid-cell': { py: 1.5 } }} />
        )}
      </SectionCard>

      <FormDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} title="Nouveau culte live">
        <LiveServiceForm onSuccess={() => { setDrawerOpen(false); refetch(); }} />
      </FormDrawer>
    </Box>
  );
}
