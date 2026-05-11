'use client';

import { useState } from 'react';
import {
  Box, Button, Chip, Divider, FormControl, InputLabel, MenuItem,
  Paper, Select, Stack, Typography,
} from '@mui/material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { CalendarSearch, Eye, Pencil, Plus, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { DataTableToolbar } from '@/components/ui/DataTableToolbar';
import { DateRangeFilter, DateRange } from '@/components/ui/DateRangeFilter';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { useConfirm } from '@/hooks/useConfirm';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import { NewVisitor } from '@/types/pastor.types';
import { ApiPaginatedResponse } from '@/types/api.types';
import { NewVisitorForm } from '@/features/new-visitors/components/NewVisitorForm';

const STATUS_LABELS: Record<string, string> = {
  NEW: 'Nouveau',
  CONTACTED: 'Contacté',
  FOLLOWING_UP: 'Suivi',
  INTEGRATED: 'Intégré',
  INACTIVE: 'Inactif',
};

const STATUS_COLORS: Record<string, 'default' | 'primary' | 'info' | 'success' | 'error'> = {
  NEW: 'default',
  CONTACTED: 'primary',
  FOLLOWING_UP: 'info',
  INTEGRATED: 'success',
  INACTIVE: 'error',
};

function PeriodSummary({ total, range }: { total: number; range: DateRange }) {
  if (!range.from && !range.to) return null;
  const fmt = (d: Date) => format(d, 'dd MMM yyyy', { locale: fr });
  const label =
    range.from && range.to
      ? `du ${fmt(range.from)} au ${fmt(range.to)}`
      : range.from
      ? `depuis le ${fmt(range.from)}`
      : `jusqu'au ${fmt(range.to!)}`;

  return (
    <Paper
      variant="outlined"
      sx={{
        mx: 2,
        mb: 1.5,
        px: 2,
        py: 1.25,
        display: 'flex',
        alignItems: 'center',
        gap: 1.5,
        bgcolor: 'primary.50',
        borderColor: 'primary.200',
        borderRadius: 2,
      }}
    >
      <CalendarSearch size={18} style={{ color: '#dc3545', flexShrink: 0 }} />
      <Box>
        <Typography variant="body2" fontWeight={600}>
          {total} visiteur{total !== 1 ? 's' : ''} trouvé{total !== 1 ? 's' : ''}
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Première visite {label}
        </Typography>
      </Box>
    </Paper>
  );
}

export default function NewVisitorsPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [dateRange, setDateRange] = useState<DateRange>({ from: null, to: null });
  const [page, setPage] = useState(0);
  const [formOpen, setFormOpen] = useState(false);
  const [selected, setSelected] = useState<NewVisitor | undefined>();
  const { confirmState, confirm, handleClose, handleConfirm } = useConfirm();

  // Reset page when any filter changes
  const handleDateChange = (range: DateRange) => { setDateRange(range); setPage(0); };
  const handleStatusChange = (v: string) => { setStatus(v); setPage(0); };
  const handleSearch = (v: string) => { setSearch(v); setPage(0); };

  const filter = {
    search: search || undefined,
    status: status || undefined,
    dateFrom: dateRange.from ? dateRange.from.toISOString().split('T')[0] : undefined,
    dateTo: dateRange.to ? dateRange.to.toISOString().split('T')[0] : undefined,
    page: page + 1,
    limit: 25,
  };

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.newVisitors.list(filter),
    queryFn: () =>
      api
        .get<ApiPaginatedResponse<NewVisitor>>(E.newVisitors.list, { params: filter })
        .then((r) => r.data),
  });

  const del = useMutation({
    mutationFn: (id: string) => api.delete(E.newVisitors.detail(id)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['newVisitors'] }),
  });

  const columns: GridColDef[] = [
    {
      field: 'firstName',
      headerName: 'Nom',
      flex: 1,
      renderCell: ({ row }) =>
        `${(row as NewVisitor).firstName} ${(row as NewVisitor).lastName}`,
    },
    {
      field: 'gender',
      headerName: 'Genre',
      width: 70,
      renderCell: ({ value }) => (value === 'MALE' ? 'H' : 'F'),
    },
    {
      field: 'phone',
      headerName: 'Téléphone',
      width: 140,
      renderCell: ({ value }) => value ?? '—',
    },
    {
      field: 'assembly',
      headerName: 'Assemblée',
      flex: 1,
      valueGetter: (v: NewVisitor['assembly']) => v?.name ?? '—',
    },
    {
      field: 'firstVisitDate',
      headerName: '1ère visite',
      width: 120,
      renderCell: ({ value }) =>
        value
          ? format(new Date(value as string), 'dd/MM/yyyy', { locale: fr })
          : '—',
    },
    {
      field: 'status',
      headerName: 'Statut',
      width: 130,
      renderCell: ({ value }) => (
        <Chip
          size="small"
          label={STATUS_LABELS[value as string] ?? value}
          color={STATUS_COLORS[value as string] ?? 'default'}
        />
      ),
    },
    {
      field: 'actions',
      type: 'actions',
      width: 100,
      getActions: ({ row }) => [
        <GridActionsCellItem
          key="view"
          icon={<Eye size={16} />}
          label="Voir"
          onClick={() => router.push(`/new-visitors/${row.id as string}`)}
        />,
        <GridActionsCellItem
          key="edit"
          icon={<Pencil size={16} />}
          label="Modifier"
          showInMenu
          onClick={() => {
            setSelected(row as NewVisitor);
            setFormOpen(true);
          }}
        />,
        <GridActionsCellItem
          key="del"
          icon={<Trash2 size={16} />}
          label="Supprimer"
          showInMenu
          onClick={() =>
            confirm({
              title: 'Supprimer ce visiteur ?',
              message: 'Action irréversible.',
              danger: true,
              confirmLabel: 'Supprimer',
              onConfirm: () => del.mutate(row.id as string),
            })
          }
        />,
      ],
    },
  ];

  const handleCreate = () => { setSelected(undefined); setFormOpen(true); };
  const handleFormClose = () => { setFormOpen(false); setSelected(undefined); };

  const hasDateFilter = dateRange.from !== null || dateRange.to !== null;

  return (
    <>
      <PageHeader
        title="Nouveaux visiteurs"
        subtitle="Suivi des visiteurs et intégration"
        actions={
          <PermissionGuard require="MEMBERS_WRITE">
            <Button
              variant="contained"
              startIcon={<Plus size={16} />}
              onClick={handleCreate}
            >
              Ajouter un visiteur
            </Button>
          </PermissionGuard>
        }
      />

      <SectionCard title="Liste des visiteurs" noPadding>
        {/* Main toolbar: search + status */}
        <DataTableToolbar
          searchValue={search}
          onSearchChange={handleSearch}
          searchPlaceholder="Nom, téléphone, email..."
          filters={
            <FormControl size="small" sx={{ minWidth: 140 }}>
              <InputLabel>Statut</InputLabel>
              <Select
                value={status}
                label="Statut"
                onChange={(e) => handleStatusChange(e.target.value)}
              >
                <MenuItem value="">Tous</MenuItem>
                {Object.keys(STATUS_LABELS).map((s) => (
                  <MenuItem key={s} value={s}>
                    {STATUS_LABELS[s]}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          }
        />

        {/* Date range filter panel */}
        <Box sx={{ px: 2, pb: 1.5 }}>
          <Divider sx={{ mb: 1.5 }} />
          <DateRangeFilter value={dateRange} onChange={handleDateChange} />
        </Box>

        {/* Period summary banner */}
        {hasDateFilter && (
          <PeriodSummary total={data?.pagination.total ?? 0} range={dateRange} />
        )}

        {/* Table */}
        {isLoading ? (
          <TableSkeleton rows={6} columns={6} />
        ) : isError ? (
          <ErrorState onRetry={refetch} />
        ) : !data?.data.length ? (
          <EmptyState
            title={
              hasDateFilter
                ? 'Aucun visiteur sur cette période'
                : 'Aucun visiteur enregistré'
            }
            description={
              hasDateFilter
                ? 'Essayez une plage de dates plus large ou modifiez les filtres.'
                : undefined
            }
            action={
              !hasDateFilter ? (
                <Button
                  variant="contained"
                  startIcon={<Plus size={16} />}
                  onClick={handleCreate}
                >
                  Ajouter
                </Button>
              ) : undefined
            }
          />
        ) : (
          <DataGrid
            rows={data.data}
            columns={columns}
            rowCount={data.pagination.total}
            paginationMode="server"
            paginationModel={{ page, pageSize: 25 }}
            onPaginationModelChange={({ page: p }) => setPage(p)}
            pageSizeOptions={[25]}
            disableRowSelectionOnClick
            autoHeight
            sx={{ border: 'none' }}
          />
        )}
      </SectionCard>

      <ConfirmDialog {...confirmState} onClose={handleClose} onConfirm={handleConfirm} />

      <FormDrawer
        open={formOpen}
        onClose={handleFormClose}
        title={selected ? 'Modifier le visiteur' : 'Enregistrer un visiteur'}
      >
        <NewVisitorForm
          visitor={selected}
          onSuccess={() => {
            handleFormClose();
            void refetch();
          }}
          onCancel={handleFormClose}
        />
      </FormDrawer>
    </>
  );
}
