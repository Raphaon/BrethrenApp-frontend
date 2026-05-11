'use client';

import { useState, useEffect } from 'react';
import {
  Box, Button, Select, MenuItem, FormControl, InputLabel, Collapse, IconButton, Tooltip, Grid, TextField,
} from '@mui/material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { Plus, Eye, Pencil, Trash2, SlidersHorizontal } from 'lucide-react';
import { usePastors, PastorsFilter } from '../hooks/usePastors';
import { useDeletePastor } from '../hooks/useDeletePastor';
import { DataTableToolbar } from '@/components/ui/DataTableToolbar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useConfirm } from '@/hooks/useConfirm';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Pastor } from '@/types/pastor.types';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useRegionsForSelect } from '@/hooks/select/useRegionsForSelect';
import { useDistrictsForSelect } from '@/hooks/select/useDistrictsForSelect';
import { useAssembliesForSelect } from '@/hooks/select/useAssembliesForSelect';

interface Props { onCreate: () => void; onEdit: (p: Pastor) => void }

export function PastorsTable({ onCreate, onEdit }: Props) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [regionId, setRegionId] = useState('');
  const [districtId, setDistrictId] = useState('');
  const [assemblyId, setAssemblyId] = useState('');
  const [ordainedAfter, setOrdainedAfter] = useState('');
  const [ordainedBefore, setOrdainedBefore] = useState('');
  const [minYears, setMinYears] = useState('');
  const [maxYears, setMaxYears] = useState('');
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [page, setPage] = useState(0);

  useEffect(() => { setPage(0); }, [search, status, regionId, districtId, assemblyId, ordainedAfter, ordainedBefore, minYears, maxYears]);

  const { data: regions = [] } = useRegionsForSelect();
  const { data: districts = [] } = useDistrictsForSelect(regionId || null);
  const { data: assemblies = [] } = useAssembliesForSelect(districtId || null, regionId || null);

  const filter: PastorsFilter = {
    search: search || undefined,
    status: status || undefined,
    regionId: regionId || undefined,
    districtId: districtId || undefined,
    assemblyId: assemblyId || undefined,
    ordainedAfter: ordainedAfter || undefined,
    ordainedBefore: ordainedBefore || undefined,
    minYearsService: minYears ? Number(minYears) : undefined,
    maxYearsService: maxYears ? Number(maxYears) : undefined,
    page: page + 1,
    limit: 25,
  };

  const { data, isLoading, isError, refetch } = usePastors(filter);
  const del = useDeletePastor();
  const { confirmState, confirm, handleClose, handleConfirm } = useConfirm();

  const columns: GridColDef[] = [
    { field: 'member', headerName: 'Pasteur', flex: 1, valueGetter: (v: Pastor['member']) => `${v?.firstName} ${v?.lastName}` },
    { field: 'title', headerName: 'Titre', width: 110, renderCell: ({ value }) => value ?? '—' },
    { field: 'assembly', headerName: 'Assemblée', flex: 1, valueGetter: (v: Pastor['assembly']) => v?.name ?? '—' },
    {
      field: 'ordainedAt', headerName: 'Ordination', width: 120,
      renderCell: ({ value }) => value ? format(new Date(value as string), 'dd/MM/yyyy', { locale: fr }) : '—',
    },
    {
      field: 'yearsService', headerName: 'Ans service', width: 110,
      renderCell: ({ value }) => value != null ? `${value as number} ans` : '—',
    },
    {
      field: 'retirementDate', headerName: 'Retraite', width: 120,
      renderCell: ({ value }) => value ? format(new Date(value as string), 'dd/MM/yyyy', { locale: fr }) : '—',
    },
    { field: 'status', headerName: 'Statut', width: 120, renderCell: ({ value }) => <StatusBadge status={value as string} /> },
    {
      field: 'actions', type: 'actions', width: 100,
      getActions: ({ row }) => [
        <GridActionsCellItem key="view" icon={<Eye size={16} />} label="Voir" onClick={() => router.push(`/pastors/${row.id as string}`)} />,
        <GridActionsCellItem key="edit" icon={<Pencil size={16} />} label="Modifier" onClick={() => onEdit(row as Pastor)} showInMenu />,
        <GridActionsCellItem key="del" icon={<Trash2 size={16} />} label="Supprimer" showInMenu
          onClick={() => confirm({ title: 'Supprimer ce pasteur ?', message: 'Action irréversible.', danger: true, confirmLabel: 'Supprimer', onConfirm: () => del.mutate(row.id as string) })} />,
      ],
    },
  ];

  if (isLoading) return <TableSkeleton rows={6} columns={6} />;
  if (isError) return <ErrorState onRetry={refetch} />;
  if (!data?.data.length && !search && !status && !regionId) return (
    <EmptyState title="Aucun pasteur" action={<PermissionGuard require="PASTORS_WRITE"><Button variant="contained" startIcon={<Plus size={16} />} onClick={onCreate}>Ajouter</Button></PermissionGuard>} />
  );

  return (
    <Box>
      <DataTableToolbar
        searchValue={search} onSearchChange={setSearch} searchPlaceholder="Nom du pasteur..."
        filters={
          <Box display="flex" gap={1} alignItems="center">
            <FormControl size="small" sx={{ minWidth: 120 }}>
              <InputLabel>Statut</InputLabel>
              <Select value={status} label="Statut" onChange={(e) => setStatus(e.target.value)}>
                <MenuItem value="">Tous</MenuItem>
                <MenuItem value="ACTIVE">Actif</MenuItem>
                <MenuItem value="INACTIVE">Inactif</MenuItem>
                <MenuItem value="RETIRED">Retraité</MenuItem>
                <MenuItem value="SUSPENDED">Suspendu</MenuItem>
              </Select>
            </FormControl>
            <Tooltip title="Filtres avancés">
              <IconButton size="small" onClick={() => setAdvancedOpen((o) => !o)} color={advancedOpen ? 'primary' : 'default'}>
                <SlidersHorizontal size={16} />
              </IconButton>
            </Tooltip>
          </Box>
        }
        actions={<PermissionGuard require="PASTORS_WRITE"><Button variant="contained" startIcon={<Plus size={16} />} onClick={onCreate}>Ajouter</Button></PermissionGuard>}
      />

      <Collapse in={advancedOpen}>
        <Box px={1} pb={2}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <FormControl size="small" fullWidth>
                <InputLabel>Région</InputLabel>
                <Select value={regionId} label="Région" onChange={(e) => { setRegionId(e.target.value); setDistrictId(''); setAssemblyId(''); }}>
                  <MenuItem value="">Toutes</MenuItem>
                  {regions.map((r) => <MenuItem key={r.id} value={r.id}>{r.name}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormControl size="small" fullWidth>
                <InputLabel>District</InputLabel>
                <Select value={districtId} label="District" onChange={(e) => { setDistrictId(e.target.value); setAssemblyId(''); }}>
                  <MenuItem value="">Tous</MenuItem>
                  {districts.map((d) => <MenuItem key={d.id} value={d.id}>{d.name}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={12} sm={4}>
              <FormControl size="small" fullWidth>
                <InputLabel>Assemblée</InputLabel>
                <Select value={assemblyId} label="Assemblée" onChange={(e) => setAssemblyId(e.target.value)}>
                  <MenuItem value="">Toutes</MenuItem>
                  {assemblies.map((a) => <MenuItem key={a.id} value={a.id}>{a.name}</MenuItem>)}
                </Select>
              </FormControl>
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField size="small" fullWidth label="Ordonné après" type="date" value={ordainedAfter}
                onChange={(e) => setOrdainedAfter(e.target.value)} InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField size="small" fullWidth label="Ordonné avant" type="date" value={ordainedBefore}
                onChange={(e) => setOrdainedBefore(e.target.value)} InputLabelProps={{ shrink: true }} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField size="small" fullWidth label="Min. ans de service" type="number" value={minYears}
                onChange={(e) => setMinYears(e.target.value)} inputProps={{ min: 0 }} />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField size="small" fullWidth label="Max. ans de service" type="number" value={maxYears}
                onChange={(e) => setMaxYears(e.target.value)} inputProps={{ min: 0 }} />
            </Grid>
          </Grid>
        </Box>
      </Collapse>

      <DataGrid
        rows={data?.data ?? []} columns={columns} rowCount={data?.pagination.total ?? 0}
        paginationMode="server" paginationModel={{ page, pageSize: 25 }}
        onPaginationModelChange={({ page: p }) => setPage(p)}
        pageSizeOptions={[25]} disableRowSelectionOnClick autoHeight sx={{ border: 'none' }}
      />
      <ConfirmDialog {...confirmState} onClose={handleClose} onConfirm={handleConfirm} />
    </Box>
  );
}
