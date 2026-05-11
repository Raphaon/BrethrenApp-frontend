'use client';

import { useState } from 'react';
import {
  Box, Button, Chip, CircularProgress, FormControl, InputLabel,
  MenuItem, Select, Stack, TextField, Typography,
} from '@mui/material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { Pencil, Plus, Trash2, Workflow } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { ApiPaginatedResponse } from '@/types/api.types';

interface Program {
  id: string;
  name: string;
  frequency: string;
  dayOfWeek?: string | null;
  startTime?: string | null;
  endTime?: string | null;
  location?: string | null;
  status: string;
  assembly: { id: string; name: string };
  ministry?: { id: string; name: string } | null;
  leader?: { id: string; firstName: string; lastName: string } | null;
}

const FREQUENCIES = [
  { value: 'WEEKLY', label: 'Hebdomadaire' },
  { value: 'BIWEEKLY', label: 'Bimensuel' },
  { value: 'MONTHLY', label: 'Mensuel' },
  { value: 'OCCASIONAL', label: 'Occasionnel' },
];

const DAYS = [
  { value: '', label: '—' },
  { value: 'MONDAY', label: 'Lundi' },
  { value: 'TUESDAY', label: 'Mardi' },
  { value: 'WEDNESDAY', label: 'Mercredi' },
  { value: 'THURSDAY', label: 'Jeudi' },
  { value: 'FRIDAY', label: 'Vendredi' },
  { value: 'SATURDAY', label: 'Samedi' },
  { value: 'SUNDAY', label: 'Dimanche' },
];

const FREQ_LABELS: Record<string, string> = Object.fromEntries(FREQUENCIES.map((f) => [f.value, f.label]));
const DAY_LABELS: Record<string, string> = Object.fromEntries(DAYS.filter((d) => d.value).map((d) => [d.value, d.label]));

function ProgramForm({ program, onSuccess, onCancel }: {
  program?: Program;
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const qc = useQueryClient();
  const { control, handleSubmit, formState: { isSubmitting } } = useForm({
    defaultValues: {
      name: program?.name ?? '',
      frequency: program?.frequency ?? 'WEEKLY',
      dayOfWeek: program?.dayOfWeek ?? '',
      startTime: program?.startTime ?? '',
      endTime: program?.endTime ?? '',
      location: program?.location ?? '',
    },
  });

  const onSubmit = async (data: any) => {
    const payload = { ...data, dayOfWeek: data.dayOfWeek || null, startTime: data.startTime || null, endTime: data.endTime || null };
    if (program) {
      await api.patch(E.programs.detail(program.id), payload);
    } else {
      await api.post(E.programs.list, payload);
    }
    await qc.invalidateQueries({ queryKey: ['programs'] });
    onSuccess();
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} display="flex" flexDirection="column" gap={2} p={1}>
      <Controller name="name" control={control} rules={{ required: true }} render={({ field }) => (
        <TextField {...field} label="Nom du programme" size="small" fullWidth required />
      )} />
      <Controller name="frequency" control={control} render={({ field }) => (
        <FormControl fullWidth size="small">
          <InputLabel>Fréquence</InputLabel>
          <Select {...field} label="Fréquence">
            {FREQUENCIES.map((f) => <MenuItem key={f.value} value={f.value}>{f.label}</MenuItem>)}
          </Select>
        </FormControl>
      )} />
      <Controller name="dayOfWeek" control={control} render={({ field }) => (
        <FormControl fullWidth size="small">
          <InputLabel>Jour</InputLabel>
          <Select {...field} value={field.value ?? ''} label="Jour">
            {DAYS.map((d) => <MenuItem key={d.value} value={d.value}>{d.label}</MenuItem>)}
          </Select>
        </FormControl>
      )} />
      <Stack direction="row" spacing={1}>
        <Controller name="startTime" control={control} render={({ field }) => (
          <TextField {...field} label="Heure début (HH:MM)" size="small" fullWidth placeholder="09:00" />
        )} />
        <Controller name="endTime" control={control} render={({ field }) => (
          <TextField {...field} label="Heure fin (HH:MM)" size="small" fullWidth placeholder="12:00" />
        )} />
      </Stack>
      <Controller name="location" control={control} render={({ field }) => (
        <TextField {...field} label="Lieu" size="small" fullWidth />
      )} />
      <Stack direction="row" spacing={1} justifyContent="flex-end" mt={1}>
        <Button onClick={onCancel}>Annuler</Button>
        <Button type="submit" variant="contained" disabled={isSubmitting}>
          {isSubmitting ? <CircularProgress size={18} /> : program ? 'Modifier' : 'Créer'}
        </Button>
      </Stack>
    </Box>
  );
}

export default function ProgramsPage() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Program | undefined>();
  const [page, setPage] = useState(0);
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['programs', page],
    queryFn: () =>
      api.get<ApiPaginatedResponse<Program>>(E.programs.list, { params: { page: page + 1, limit: 25 } })
        .then((r) => r.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(E.programs.detail(id)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['programs'] }),
  });

  const handleCreate = () => { setSelected(undefined); setOpen(true); };
  const handleEdit = (p: Program) => { setSelected(p); setOpen(true); };
  const handleClose = () => { setOpen(false); setSelected(undefined); };

  const columns: GridColDef<Program>[] = [
    {
      field: 'name',
      headerName: 'Programme',
      flex: 1.5,
      minWidth: 180,
      renderCell: ({ row }) => (
        <Stack direction="row" alignItems="center" gap={1}>
          <Workflow size={16} color="#7B1FA2" />
          <Box>
            <Typography variant="body2" fontWeight={600}>{row.name}</Typography>
            <Typography variant="caption" color="text.secondary">{row.assembly.name}</Typography>
          </Box>
        </Stack>
      ),
    },
    {
      field: 'frequency',
      headerName: 'Fréquence',
      width: 140,
      renderCell: ({ value }) => <Chip label={FREQ_LABELS[value] ?? value} size="small" />,
    },
    {
      field: 'dayOfWeek',
      headerName: 'Horaire',
      width: 160,
      renderCell: ({ row }) => {
        const day = DAY_LABELS[row.dayOfWeek ?? ''] ?? '—';
        return row.startTime ? `${day} ${row.startTime}–${row.endTime ?? '?'}` : day;
      },
    },
    {
      field: 'ministry',
      headerName: 'Ministère',
      width: 150,
      renderCell: ({ value }) => value?.name ?? '—',
    },
    {
      field: 'location',
      headerName: 'Lieu',
      width: 150,
      renderCell: ({ value }) => value ?? '—',
    },
    {
      field: 'status',
      headerName: 'Statut',
      width: 110,
      renderCell: ({ value }) => (
        <Chip
          label={value === 'ACTIVE' ? 'Actif' : value === 'PAUSED' ? 'Pausé' : 'Archivé'}
          size="small"
          color={value === 'ACTIVE' ? 'success' : value === 'PAUSED' ? 'warning' : 'default'}
        />
      ),
    },
    {
      field: 'actions',
      type: 'actions',
      width: 80,
      getActions: ({ row }) => [
        <GridActionsCellItem key="edit" icon={<Pencil size={16} />} label="Modifier" onClick={() => handleEdit(row)} />,
        <GridActionsCellItem key="delete" icon={<Trash2 size={16} />} label="Supprimer" onClick={() => deleteMutation.mutate(row.id)} showInMenu />,
      ],
    },
  ];

  return (
    <>
      <PageHeader
        title="Programmes"
        subtitle="Cultes, réunions de prière, études bibliques et autres programmes récurrents"
        actions={
          <PermissionGuard require="EVENTS_WRITE">
            <Button variant="contained" startIcon={<Plus size={16} />} onClick={handleCreate}>
              Nouveau programme
            </Button>
          </PermissionGuard>
        }
      />
      <SectionCard title={`${data?.pagination?.total ?? 0} programmes`} noPadding>
        <DataGrid
          rows={data?.data ?? []}
          columns={columns}
          loading={isLoading}
          paginationMode="server"
          rowCount={data?.pagination?.total ?? 0}
          paginationModel={{ page, pageSize: 25 }}
          onPaginationModelChange={({ page: p }) => setPage(p)}
          pageSizeOptions={[25]}
          disableRowSelectionOnClick
          autoHeight
          sx={{ border: 0 }}
        />
      </SectionCard>
      <FormDrawer open={open} onClose={handleClose} title={selected ? 'Modifier le programme' : 'Créer un programme'}>
        <ProgramForm key={selected?.id ?? 'new'} program={selected} onSuccess={handleClose} onCancel={handleClose} />
      </FormDrawer>
    </>
  );
}
