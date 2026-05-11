'use client';

import { Box, Button, Chip } from '@mui/material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { UserMinus } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { useRemoveMinistryMember } from '../hooks/useRemoveMinistryMember';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { useConfirm } from '@/hooks/useConfirm';
import { MinistryMember } from '@/types/ministry.types';
import { AddMinistryMemberDialog } from './AddMinistryMemberDialog';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { ApiPaginatedResponse } from '@/types/api.types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Props { ministryId: string; assemblyId?: string | null }

export function MinistryMembersTab({ ministryId, assemblyId }: Props) {
  const [addOpen, setAddOpen] = useState(false);
  const remove = useRemoveMinistryMember(ministryId);
  const { confirmState, confirm, handleClose, handleConfirm } = useConfirm();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['ministries', 'members', ministryId],
    queryFn: () => api.get<ApiPaginatedResponse<MinistryMember>>(E.ministries.members(ministryId)).then((r) => r.data),
    enabled: !!ministryId,
  });

  const columns: GridColDef[] = [
    { field: 'member', headerName: 'Membre', flex: 1, valueGetter: (v: MinistryMember['member']) => `${v?.firstName ?? ''} ${v?.lastName ?? ''}` },
    { field: 'role', headerName: 'Rôle', width: 120, renderCell: ({ value }) => <Chip label={value as string} size="small" color="primary" variant="outlined" /> },
    { field: 'joinedAt', headerName: 'Depuis', width: 120, renderCell: ({ value }) => format(new Date(value as string), 'dd/MM/yyyy', { locale: fr }) },
    { field: 'status', headerName: 'Statut', width: 100 },
    {
      field: 'actions', type: 'actions', width: 80,
      getActions: ({ row }) => [
        <GridActionsCellItem key="remove" icon={<UserMinus size={16} />} label="Retirer" showInMenu
          onClick={() => confirm({ title: 'Retirer ce membre ?', message: 'Le membre sera retiré du ministère.', danger: true, confirmLabel: 'Retirer', onConfirm: () => remove.mutate((row as MinistryMember).memberId) })} />,
      ],
    },
  ];

  if (isLoading) return <TableSkeleton rows={4} columns={4} />;
  if (isError) return <ErrorState onRetry={refetch} />;
  if (!data?.data.length) return (
    <EmptyState title="Aucun membre" action={
      <PermissionGuard require="MINISTRIES_WRITE">
        <Button variant="contained" startIcon={<Plus size={16} />} onClick={() => setAddOpen(true)}>Ajouter</Button>
      </PermissionGuard>
    } />
  );

  return (
    <Box>
      <Box display="flex" justifyContent="flex-end" mb={1}>
        <PermissionGuard require="MINISTRIES_WRITE">
          <Button size="small" variant="outlined" startIcon={<Plus size={14} />} onClick={() => setAddOpen(true)}>Ajouter un membre</Button>
        </PermissionGuard>
      </Box>
      <DataGrid rows={data?.data ?? []} columns={columns} autoHeight disableRowSelectionOnClick sx={{ border: 'none' }} pageSizeOptions={[25]} />
      <ConfirmDialog {...confirmState} onClose={handleClose} onConfirm={handleConfirm} />
      <AddMinistryMemberDialog ministryId={ministryId} assemblyId={assemblyId} open={addOpen} onClose={() => setAddOpen(false)} />
    </Box>
  );
}
