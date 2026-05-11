'use client';

import { useState } from 'react';
import { Button } from '@mui/material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { Plus, Eye, Pencil, Trash2, Download } from 'lucide-react';
import { exportToCsv } from '@/utils/csv';
import { useRegions } from '../hooks/useRegions';
import { useDeleteRegion } from '../hooks/useDeleteRegion';
import { DataTableToolbar } from '@/components/ui/DataTableToolbar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useDebounce } from '@/hooks/useDebounce';
import { useConfirm } from '@/hooks/useConfirm';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Region } from '@/types/geography.types';
import { useRouter } from 'next/navigation';

interface Props { onCreate: () => void; onEdit: (r: Region) => void; }

export function RegionsTable({ onCreate, onEdit }: Props) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const debouncedSearch = useDebounce(search);
  const { data, isLoading, isError, refetch } = useRegions({ search: debouncedSearch || undefined, page: page + 1 });
  const deleteRegion = useDeleteRegion();
  const { confirmState, confirm, handleClose, handleConfirm } = useConfirm();

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Nom', flex: 1 },
    { field: 'code', headerName: 'Code', width: 100 },
    { field: 'status', headerName: 'Statut', width: 120, renderCell: ({ value }) => <StatusBadge status={value as string} /> },
    { field: '_count', headerName: 'Districts', width: 100, valueGetter: (v: Region['_count']) => v?.districts ?? '-' },
    {
      field: 'actions', type: 'actions', width: 100,
      getActions: ({ row }) => [
        <GridActionsCellItem key="view" icon={<Eye size={16} />} label="Voir" onClick={() => router.push(`/regions/${row.id as string}`)} />,
        <GridActionsCellItem key="edit" icon={<Pencil size={16} />} label="Modifier" onClick={() => onEdit(row as Region)} showInMenu />,
        <GridActionsCellItem key="del" icon={<Trash2 size={16} />} label="Supprimer" onClick={() => confirm({ title: 'Supprimer cette région ?', message: 'Action irréversible.', danger: true, confirmLabel: 'Supprimer', onConfirm: () => deleteRegion.mutate(row.id as string) })} showInMenu />,
      ],
    },
  ];

  if (isLoading) return <TableSkeleton />;
  if (isError) return <ErrorState onRetry={refetch} />;
  if (!data?.data.length && !search) return <EmptyState title="Aucune région" action={<PermissionGuard require="REGIONS_WRITE"><Button variant="contained" startIcon={<Plus size={16} />} onClick={onCreate}>Créer</Button></PermissionGuard>} />;

  return (
    <>
      <DataTableToolbar
        searchValue={search} onSearchChange={setSearch} searchPlaceholder="Rechercher une région..."
        actions={
          <>
            <Button size="small" startIcon={<Download size={14} />} onClick={() => exportToCsv('regions.csv', (data?.data ?? []).map((r) => ({ nom: r.name, code: r.code ?? '', statut: r.status, districts: r._count?.districts ?? 0 })))}>
              Exporter
            </Button>
            <PermissionGuard require="REGIONS_WRITE"><Button variant="contained" startIcon={<Plus size={16} />} onClick={onCreate}>Créer</Button></PermissionGuard>
          </>
        }
      />
      <DataGrid rows={data?.data ?? []} columns={columns} rowCount={data?.pagination.total ?? 0} paginationMode="server" paginationModel={{ page, pageSize: 25 }} onPaginationModelChange={({ page: p }) => setPage(p)} pageSizeOptions={[25]} autoHeight disableRowSelectionOnClick sx={{ border: 'none' }} />
      <ConfirmDialog {...confirmState} onClose={handleClose} onConfirm={handleConfirm} />
    </>
  );
}
