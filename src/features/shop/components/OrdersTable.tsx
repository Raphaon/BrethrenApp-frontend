'use client';

import { useState, useEffect } from 'react';
import { Box, Button, Chip, FormControl, InputLabel, MenuItem, Select, Typography } from '@mui/material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { CheckCircle, Truck, Package, XCircle } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useOrders } from '../hooks/useOrders';
import { useUpdateOrderStatus } from '../hooks/useUpdateOrderStatus';
import { DataTableToolbar } from '@/components/ui/DataTableToolbar';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import { CopyableText } from '@/components/ui/CopyableText';
import {
  ShopOrder, ShopOrderStatus,
  ORDER_STATUS_LABELS, ORDER_STATUS_COLORS,
} from '@/types/shop.types';

export function OrdersTable() {
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(0);

  useEffect(() => { setPage(0); }, [status]);

  const { data, isLoading, isError, refetch } = useOrders({
    status: (status as ShopOrderStatus) || undefined,
    page: page + 1,
    limit: 25,
  });

  const updateStatus = useUpdateOrderStatus();

  const columns: GridColDef[] = [
    {
      field: 'reference',
      headerName: 'Référence',
      width: 150,
      renderCell: ({ value }) => <CopyableText text={value as string} variant="caption" />,
    },
    {
      field: 'user',
      headerName: 'Membre',
      flex: 1,
      valueGetter: (v: ShopOrder['user']) => v ? `${v.firstName} ${v.lastName}` : '—',
    },
    {
      field: 'items',
      headerName: 'Articles',
      width: 90,
      renderCell: ({ value }) => (
        <Chip label={`${(value as ShopOrder['items']).length} art.`} size="small" />
      ),
    },
    {
      field: 'total',
      headerName: 'Total (XAF)',
      width: 130,
      renderCell: ({ value }) => (
        <Typography variant="body2" fontWeight={700}>
          {Number(value).toLocaleString('fr-CM')} XAF
        </Typography>
      ),
    },
    {
      field: 'deliveryMethod',
      headerName: 'Livraison',
      width: 110,
      renderCell: ({ value }) => (
        <Chip
          label={value === 'PICKUP' ? 'Retrait' : 'Livraison'}
          size="small"
          icon={value === 'PICKUP' ? <Package size={12} /> : <Truck size={12} />}
          variant="outlined"
        />
      ),
    },
    {
      field: 'status',
      headerName: 'Statut',
      width: 130,
      renderCell: ({ value }) => (
        <Chip
          label={ORDER_STATUS_LABELS[value as ShopOrderStatus] ?? value}
          size="small"
          color={ORDER_STATUS_COLORS[value as ShopOrderStatus]}
        />
      ),
    },
    {
      field: 'createdAt',
      headerName: 'Date',
      width: 120,
      renderCell: ({ value }) =>
        value ? format(new Date(value as string), 'dd/MM/yyyy', { locale: fr }) : '—',
    },
    {
      field: 'actions',
      type: 'actions',
      width: 120,
      getActions: ({ row }) => {
        const order = row as ShopOrder;
        const actions = [];

        if (order.status === 'PENDING') {
          actions.push(
            <GridActionsCellItem
              key="confirm"
              icon={<CheckCircle size={16} />}
              label="Confirmer"
              onClick={() => updateStatus.mutate({ id: order.id, status: 'CONFIRMED' })}
              showInMenu
            />,
            <GridActionsCellItem
              key="cancel"
              icon={<XCircle size={16} />}
              label="Annuler"
              onClick={() => updateStatus.mutate({ id: order.id, status: 'CANCELLED' })}
              showInMenu
            />,
          );
        }
        if (order.status === 'CONFIRMED') {
          actions.push(
            <GridActionsCellItem
              key="ship"
              icon={<Truck size={16} />}
              label="Expédier"
              onClick={() => updateStatus.mutate({ id: order.id, status: 'SHIPPED' })}
              showInMenu
            />,
          );
        }
        if (order.status === 'SHIPPED') {
          actions.push(
            <GridActionsCellItem
              key="deliver"
              icon={<CheckCircle size={16} />}
              label="Marquer livrée"
              onClick={() => updateStatus.mutate({ id: order.id, status: 'DELIVERED' })}
              showInMenu
            />,
          );
        }

        return actions;
      },
    },
  ];

  if (isLoading) return <TableSkeleton rows={6} columns={7} />;
  if (isError) return <ErrorState onRetry={refetch} />;
  if (!data?.data.length && !status) {
    return (
      <EmptyState
        title="Aucune commande"
        description="Les commandes passées par les membres apparaîtront ici."
      />
    );
  }

  return (
    <Box>
      <DataTableToolbar
        searchValue=""
        onSearchChange={() => {}}
        searchPlaceholder="Rechercher..."
        filters={
          <FormControl size="small" sx={{ minWidth: 150 }}>
            <InputLabel>Statut</InputLabel>
            <Select value={status} label="Statut" onChange={(e) => setStatus(e.target.value)}>
              <MenuItem value="">Tous</MenuItem>
              {Object.entries(ORDER_STATUS_LABELS).map(([v, l]) => (
                <MenuItem key={v} value={v}>{l}</MenuItem>
              ))}
            </Select>
          </FormControl>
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
    </Box>
  );
}
