'use client';

import { useState, useEffect } from 'react';
import { Box, Button, Select, MenuItem, FormControl, InputLabel } from '@mui/material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { Plus, Eye, Pencil, Trash2, CheckCircle, XCircle } from 'lucide-react';
import { useUsers } from '../hooks/useUsers';
import { useDeleteUser } from '../hooks/useDeleteUser';
import { useToggleUserStatus } from '../hooks/useToggleUserStatus';
import { DataTableToolbar } from '@/components/ui/DataTableToolbar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { useDebounce } from '@/hooks/useDebounce';
import { useConfirm } from '@/hooks/useConfirm';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { UserStatus } from '@/types/enums';
import { USER_STATUS_LABELS } from '@/lib/labels';
import { User } from '@/types/user.types';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Props {
  onCreate: () => void;
  onEdit: (user: User) => void;
}

export function UsersTable({ onCreate, onEdit }: Props) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<string>('');
  const [page, setPage] = useState(0);
  const debouncedSearch = useDebounce(search);

  useEffect(() => { setPage(0); }, [debouncedSearch, status]);

  const { data, isLoading, isError, error, refetch } = useUsers({
    search: debouncedSearch || undefined,
    status: (status as UserStatus) || undefined,
    page: page + 1,
    limit: 25,
  });

  const deleteUser = useDeleteUser();
  const toggleStatus = useToggleUserStatus();
  const { confirmState, confirm, handleClose, handleConfirm } = useConfirm();

  const columns: GridColDef[] = [
    { field: 'firstName', headerName: 'Prénom', flex: 1 },
    { field: 'lastName', headerName: 'Nom', flex: 1 },
    { field: 'email', headerName: 'Email', flex: 1.5 },
    {
      field: 'status',
      headerName: 'Statut',
      width: 130,
      renderCell: ({ value }) => <StatusBadge status={value as string} />,
    },
    {
      field: 'createdAt',
      headerName: 'Créé le',
      width: 120,
      renderCell: ({ value }) => value ? format(new Date(value as string), 'dd/MM/yyyy', { locale: fr }) : '-',
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: '',
      width: 120,
      getActions: ({ row }) => [
        <GridActionsCellItem key="view" icon={<Eye size={16} />} label="Voir" onClick={() => router.push(`/users/${row.id as string}`)} />,
        <GridActionsCellItem key="edit" icon={<Pencil size={16} />} label="Modifier" onClick={() => onEdit(row as User)} showInMenu />,
        <GridActionsCellItem
          key="toggle"
          icon={row.status === 'ACTIVE' ? <XCircle size={16} /> : <CheckCircle size={16} />}
          label={row.status === 'ACTIVE' ? 'Désactiver' : 'Activer'}
          onClick={() => toggleStatus.mutate({ id: row.id as string, activate: row.status !== 'ACTIVE' })}
          showInMenu
        />,
        <GridActionsCellItem
          key="delete"
          icon={<Trash2 size={16} />}
          label="Supprimer"
          onClick={() => confirm({ title: 'Supprimer cet utilisateur ?', message: 'Cette action est irréversible.', danger: true, confirmLabel: 'Supprimer', onConfirm: () => deleteUser.mutate(row.id as string) })}
          showInMenu
        />,
      ],
    },
  ];

  if (isLoading) return <TableSkeleton rows={5} columns={5} />;
  if (isError) return <ErrorState message={(error as { response?: { data?: { message?: string } } }).response?.data?.message} onRetry={refetch} />;
  if (!data?.data.length && !search && !status) return (
    <EmptyState title="Aucun utilisateur" description="Créez le premier utilisateur." action={<PermissionGuard require="USERS_WRITE"><Button variant="contained" startIcon={<Plus size={16} />} onClick={onCreate}>Créer</Button></PermissionGuard>} />
  );

  return (
    <Box>
      <DataTableToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Rechercher un utilisateur..."
        filters={
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Statut</InputLabel>
            <Select value={status} label="Statut" onChange={(e) => setStatus(e.target.value)}>
              <MenuItem value="">Tous</MenuItem>
              {Object.values(UserStatus).map((s) => <MenuItem key={s} value={s}>{USER_STATUS_LABELS[s] ?? s}</MenuItem>)}
            </Select>
          </FormControl>
        }
        actions={
          <PermissionGuard require="USERS_WRITE">
            <Button variant="contained" startIcon={<Plus size={16} />} onClick={onCreate}>Créer</Button>
          </PermissionGuard>
        }
      />
      <DataGrid
        rows={data?.data ?? []}
        columns={columns}
        rowCount={data?.pagination.total ?? 0}
        paginationMode="server"
        paginationModel={{ page, pageSize: 25 }}
        onPaginationModelChange={({ page: p }) => setPage(p)}
        pageSizeOptions={[25]}
        disableRowSelectionOnClick
        autoHeight
        sx={{ border: 'none' }}
      />
      <ConfirmDialog {...confirmState} onClose={handleClose} onConfirm={handleConfirm} />
    </Box>
  );
}
