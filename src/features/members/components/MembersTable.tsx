'use client';

import { useState, useEffect } from 'react';
import { Box, Button, Select, MenuItem, FormControl, InputLabel, Chip } from '@mui/material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { Plus, Eye, Pencil, UserX, Download, Upload } from 'lucide-react';
import { exportToCsv } from '@/utils/csv';
import { MembersImportDialog } from './MembersImportDialog';
import { useMembers } from '../hooks/useMembers';
import { useDeleteMember } from '../hooks/useDeleteMember';
import { DataTableToolbar } from '@/components/ui/DataTableToolbar';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { CopyableText } from '@/components/ui/CopyableText';
import { useDebounce } from '@/hooks/useDebounce';
import { useConfirm } from '@/hooks/useConfirm';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Gender, MemberStatus } from '@/types/enums';
import { MEMBER_STATUS_LABELS } from '@/lib/labels';
import { Member } from '@/types/member.types';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Props { onCreate: () => void; onEdit: (m: Member) => void; }

export function MembersTable({ onCreate, onEdit }: Props) {
  const router = useRouter();
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [gender, setGender] = useState('');
  const [page, setPage] = useState(0);
  const debouncedSearch = useDebounce(search);

  useEffect(() => { setPage(0); }, [debouncedSearch, status, gender]);

  const { data, isLoading, isError, refetch } = useMembers({
    search: debouncedSearch || undefined,
    status: (status as MemberStatus) || undefined,
    gender: (gender as Gender) || undefined,
    page: page + 1,
    limit: 25,
  });

  const [importOpen, setImportOpen] = useState(false);
  const deleteMember = useDeleteMember();
  const { confirmState, confirm, handleClose, handleConfirm } = useConfirm();

  const columns: GridColDef[] = [
    {
      field: 'matricule', headerName: 'Matricule', width: 130,
      renderCell: ({ value }) => <CopyableText text={value as string} variant="caption" />,
    },
    { field: 'firstName', headerName: 'Prénom', flex: 1 },
    { field: 'lastName', headerName: 'Nom', flex: 1 },
    {
      field: 'gender', headerName: 'Genre', width: 90,
      renderCell: ({ value }) => <Chip label={value === 'MALE' ? 'H' : 'F'} size="small" color={value === 'MALE' ? 'info' : 'error'} />,
    },
    { field: 'assembly', headerName: 'Assemblée', flex: 1, valueGetter: (v: Member['assembly']) => v?.name },
    { field: 'status', headerName: 'Statut', width: 130, renderCell: ({ value }) => <StatusBadge status={value as string} /> },
    {
      field: 'memberSince', headerName: 'Depuis', width: 110,
      renderCell: ({ value }) => value ? format(new Date(value as string), 'dd/MM/yyyy', { locale: fr }) : '-',
    },
    {
      field: 'actions', type: 'actions', width: 100,
      getActions: ({ row }) => [
        <GridActionsCellItem key="view" icon={<Eye size={16} />} label="Voir" onClick={() => router.push(`/members/${row.id as string}`)} />,
        <GridActionsCellItem key="edit" icon={<Pencil size={16} />} label="Modifier" onClick={() => onEdit(row as Member)} showInMenu />,
        <GridActionsCellItem
          key="del" icon={<UserX size={16} />} label="Désactiver le membre" showInMenu
          onClick={() => confirm({ title: 'Désactiver ce membre ?', message: 'Le membre sera marqué comme inactif.', danger: true, confirmLabel: 'Désactiver', onConfirm: () => deleteMember.mutate(row.id as string) })}
        />,
      ],
    },
  ];

  if (isLoading) return <TableSkeleton rows={6} columns={7} />;
  if (isError) return <ErrorState onRetry={refetch} />;
  if (!data?.data.length && !search && !status) return (
    <EmptyState title="Aucun membre" action={<PermissionGuard require="MEMBERS_WRITE"><Button variant="contained" startIcon={<Plus size={16} />} onClick={onCreate}>Ajouter</Button></PermissionGuard>} />
  );

  return (
    <Box>
      <DataTableToolbar
        searchValue={search}
        onSearchChange={setSearch}
        searchPlaceholder="Nom, matricule, email..."
        filters={
          <Box display="flex" gap={1}>
            <FormControl size="small" sx={{ minWidth: 130 }}>
              <InputLabel>Genre</InputLabel>
              <Select value={gender} label="Genre" onChange={(e) => setGender(e.target.value)}>
                <MenuItem value="">Tous</MenuItem>
                <MenuItem value="MALE">Hommes</MenuItem>
                <MenuItem value="FEMALE">Femmes</MenuItem>
              </Select>
            </FormControl>
            <FormControl size="small" sx={{ minWidth: 130 }}>
              <InputLabel>Statut</InputLabel>
              <Select value={status} label="Statut" onChange={(e) => setStatus(e.target.value)}>
                <MenuItem value="">Tous</MenuItem>
                {Object.values(MemberStatus).map((s) => <MenuItem key={s} value={s}>{MEMBER_STATUS_LABELS[s] ?? s}</MenuItem>)}
              </Select>
            </FormControl>
          </Box>
        }
        actions={
          <>
            <Button size="small" startIcon={<Download size={14} />} onClick={() => exportToCsv('membres.csv', (data?.data ?? []).map((m) => ({ matricule: m.matricule, prenom: m.firstName, nom: m.lastName, genre: m.gender, assemblee: m.assembly?.name ?? '', statut: m.status })))}>
              Exporter
            </Button>
            <PermissionGuard require="MEMBERS_WRITE">
              <Button size="small" variant="outlined" startIcon={<Upload size={14} />} onClick={() => setImportOpen(true)}>Import CSV</Button>
            </PermissionGuard>
            <PermissionGuard require="MEMBERS_WRITE"><Button variant="contained" startIcon={<Plus size={16} />} onClick={onCreate}>Ajouter</Button></PermissionGuard>
          </>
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
      <MembersImportDialog open={importOpen} onClose={() => setImportOpen(false)} />
    </Box>
  );
}
