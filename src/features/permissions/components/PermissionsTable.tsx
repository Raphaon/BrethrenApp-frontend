'use client';

import { useState } from 'react';
import { Box, Chip, FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { usePermissions } from '../hooks/usePermissions';
import { usePermissionModules } from '../hooks/usePermissionModules';
import { DataTableToolbar } from '@/components/ui/DataTableToolbar';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { Permission } from '@/types/auth.types';

export function PermissionsTable() {
  const [search, setSearch] = useState('');
  const [module, setModule] = useState('');
  const { data, isLoading, isError, refetch } = usePermissions(module ? { module } : undefined);
  const { data: modulesData } = usePermissionModules();
  const modules = modulesData?.data ?? [];

  const filtered = (data?.data ?? []).filter(
    (p) => !search || p.name.toLowerCase().includes(search.toLowerCase()) || p.displayName.toLowerCase().includes(search.toLowerCase())
  );

  const columns: GridColDef[] = [
    { field: 'name', headerName: 'Permission', flex: 1, renderCell: ({ value }) => <code style={{ fontSize: 12 }}>{value as string}</code> },
    { field: 'displayName', headerName: 'Description', flex: 1 },
    { field: 'module', headerName: 'Module', width: 160, renderCell: ({ value }) => <Chip label={value as string} size="small" variant="outlined" /> },
    { field: 'action', headerName: 'Action', width: 120, renderCell: ({ value }) => <Chip label={value as string} size="small" color="primary" variant="outlined" /> },
  ];

  if (isLoading) return <TableSkeleton rows={8} columns={4} />;
  if (isError) return <ErrorState onRetry={refetch} />;

  return (
    <Box>
      <DataTableToolbar
        searchValue={search} onSearchChange={setSearch} searchPlaceholder="Nom de la permission..."
        filters={
          <FormControl size="small" sx={{ minWidth: 160 }}>
            <InputLabel>Module</InputLabel>
            <Select value={module} label="Module" onChange={(e) => setModule(e.target.value)}>
              <MenuItem value="">Tous</MenuItem>
              {modules.map((m: string) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
            </Select>
          </FormControl>
        }
      />
      <DataGrid
        rows={filtered} columns={columns} autoHeight disableRowSelectionOnClick
        sx={{ border: 'none' }} pageSizeOptions={[25, 50]}
        initialState={{ pagination: { paginationModel: { pageSize: 25 } } }}
        getRowId={(r: Permission) => r.id}
      />
    </Box>
  );
}
