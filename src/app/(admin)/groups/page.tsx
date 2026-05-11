'use client';

import { useState } from 'react';
import {
  Autocomplete, Avatar, Box, Button, Chip, CircularProgress, FormControl, InputLabel,
  MenuItem, Select, Stack, TextField, Tooltip, Typography,
} from '@mui/material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { Pencil, Plus, Trash2, Users } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { ApiPaginatedResponse } from '@/types/api.types';
import { useAssembliesForSelect } from '@/hooks/select/useAssembliesForSelect';

interface Group {
  id: string;
  name: string;
  type: string;
  status: string;
  meetingDay?: string | null;
  meetingTime?: string | null;
  location?: string | null;
  assembly: { id: string; name: string };
  leader?: { id: string; firstName: string; lastName: string } | null;
  _count: { members: number };
}

const GROUP_TYPES = [
  { value: 'CELL_GROUP', label: 'Groupe de maison' },
  { value: 'PRAYER_CELL', label: 'Cellule de prière' },
  { value: 'CHOIR', label: 'Chorale' },
  { value: 'YOUTH', label: 'Groupe des jeunes' },
  { value: 'WELCOME_TEAM', label: 'Équipe accueil' },
  { value: 'MEDIA_TEAM', label: 'Équipe média' },
  { value: 'BIBLE_STUDY', label: 'Étude biblique' },
  { value: 'OTHER', label: 'Autre' },
];

const DAYS = [
  { value: 'MONDAY', label: 'Lundi' },
  { value: 'TUESDAY', label: 'Mardi' },
  { value: 'WEDNESDAY', label: 'Mercredi' },
  { value: 'THURSDAY', label: 'Jeudi' },
  { value: 'FRIDAY', label: 'Vendredi' },
  { value: 'SATURDAY', label: 'Samedi' },
  { value: 'SUNDAY', label: 'Dimanche' },
];

function GroupForm({ group, onSuccess, onCancel }: {
  group?: Group;
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const qc = useQueryClient();
  const { data: assemblies = [], isLoading: assembliesLoading } = useAssembliesForSelect();
  const { control, handleSubmit, formState: { isSubmitting } } = useForm({
    defaultValues: {
      name: group?.name ?? '',
      assemblyId: group?.assembly?.id ?? '',
      type: group?.type ?? 'OTHER',
      meetingDay: group?.meetingDay ?? '',
      meetingTime: group?.meetingTime ?? '',
      location: group?.location ?? '',
    },
  });

  const onSubmit = async (data: any) => {
    if (group) {
      const payload = { ...data };
      delete payload.assemblyId;
      await api.patch(E.groups.detail(group.id), payload);
    } else {
      await api.post(E.groups.list, data);
    }
    await qc.invalidateQueries({ queryKey: ['groups'] });
    onSuccess();
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} display="flex" flexDirection="column" gap={2} p={1}>
      <Controller name="name" control={control} rules={{ required: true }} render={({ field }) => (
        <TextField {...field} label="Nom du groupe" size="small" fullWidth required />
      )} />
      {!group && (
        <Controller name="assemblyId" control={control} rules={{ required: true }} render={({ field, fieldState }) => (
          <Autocomplete
            options={assemblies}
            loading={assembliesLoading}
            value={assemblies.find((a) => a.id === field.value) ?? null}
            onChange={(_, option) => field.onChange(option?.id ?? '')}
            getOptionLabel={(option) => option.name}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            noOptionsText="Aucune assemblée trouvée"
            renderInput={(params) => (
              <TextField
                {...params}
                label="Assemblée"
                size="small"
                required
                error={!!fieldState.error}
                helperText={fieldState.error ? 'Choisissez l’assemblée du groupe.' : undefined}
              />
            )}
          />
        )} />
      )}
      <Controller name="type" control={control} render={({ field }) => (
        <FormControl fullWidth size="small">
          <InputLabel>Type</InputLabel>
          <Select {...field} label="Type">
            {GROUP_TYPES.map((t) => <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>)}
          </Select>
        </FormControl>
      )} />
      <Controller name="meetingDay" control={control} render={({ field }) => (
        <FormControl fullWidth size="small">
          <InputLabel>Jour de réunion</InputLabel>
          <Select {...field} value={field.value ?? ''} label="Jour de réunion">
            <MenuItem value="">—</MenuItem>
            {DAYS.map((d) => <MenuItem key={d.value} value={d.value}>{d.label}</MenuItem>)}
          </Select>
        </FormControl>
      )} />
      <Controller name="meetingTime" control={control} render={({ field }) => (
        <TextField {...field} label="Heure (HH:MM)" size="small" fullWidth placeholder="18:00" />
      )} />
      <Controller name="location" control={control} render={({ field }) => (
        <TextField {...field} label="Lieu" size="small" fullWidth />
      )} />
      <Stack direction="row" spacing={1} justifyContent="flex-end" mt={1}>
        <Button onClick={onCancel}>Annuler</Button>
        <Button type="submit" variant="contained" disabled={isSubmitting}>
          {isSubmitting ? <CircularProgress size={18} /> : group ? 'Modifier' : 'Créer'}
        </Button>
      </Stack>
    </Box>
  );
}

export default function GroupsPage() {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Group | undefined>();
  const [page, setPage] = useState(0);
  const qc = useQueryClient();
  const router = useRouter();

  const { data, isLoading } = useQuery({
    queryKey: ['groups', page],
    queryFn: () =>
      api.get<ApiPaginatedResponse<Group>>(E.groups.list, { params: { page: page + 1, limit: 25 } })
        .then((r) => r.data),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(E.groups.detail(id)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['groups'] }),
  });

  const handleCreate = () => { setSelected(undefined); setOpen(true); };
  const handleEdit = (g: Group) => { setSelected(g); setOpen(true); };
  const handleClose = () => { setOpen(false); setSelected(undefined); };

  const TYPE_LABELS: Record<string, string> = Object.fromEntries(GROUP_TYPES.map((t) => [t.value, t.label]));

  const columns: GridColDef<Group>[] = [
    {
      field: 'name',
      headerName: 'Groupe',
      flex: 1.5,
      minWidth: 180,
      renderCell: ({ row }) => (
        <Stack direction="row" alignItems="center" gap={1}>
          <Avatar sx={{ width: 32, height: 32, bgcolor: 'primary.light', fontSize: 14 }}>
            <Users size={14} />
          </Avatar>
          <Box>
            <Typography variant="body2" fontWeight={600}>{row.name}</Typography>
            <Typography variant="caption" color="text.secondary">{row.assembly.name}</Typography>
          </Box>
        </Stack>
      ),
    },
    {
      field: 'type',
      headerName: 'Type',
      width: 160,
      renderCell: ({ value }) => <Chip label={TYPE_LABELS[value] ?? value} size="small" />,
    },
    {
      field: 'leader',
      headerName: 'Responsable',
      width: 160,
      renderCell: ({ value }) => value ? `${value.firstName} ${value.lastName}` : '—',
    },
    {
      field: 'meetingDay',
      headerName: 'Réunion',
      width: 130,
      renderCell: ({ row }) => {
        const day = DAYS.find((d) => d.value === row.meetingDay)?.label ?? '—';
        return row.meetingTime ? `${day} ${row.meetingTime}` : day;
      },
    },
    {
      field: '_count',
      headerName: 'Membres',
      width: 100,
      align: 'center',
      renderCell: ({ value }) => (
        <Chip label={value?.members ?? 0} size="small" color="primary" variant="outlined" />
      ),
    },
    {
      field: 'status',
      headerName: 'Statut',
      width: 100,
      renderCell: ({ value }) => (
        <Chip label={value === 'ACTIVE' ? 'Actif' : 'Inactif'} size="small" color={value === 'ACTIVE' ? 'success' : 'default'} />
      ),
    },
    {
      field: 'actions',
      type: 'actions',
      width: 100,
      getActions: ({ row }) => [
        <GridActionsCellItem key="detail" icon={<Tooltip title="Détail"><Users size={16} /></Tooltip>} label="Détail" onClick={() => router.push(`/groups/${row.id}`)} />,
        <GridActionsCellItem key="edit" icon={<Tooltip title="Modifier"><Pencil size={16} /></Tooltip>} label="Modifier" onClick={() => handleEdit(row)} />,
        <GridActionsCellItem key="delete" icon={<Tooltip title="Supprimer"><Trash2 size={16} /></Tooltip>} label="Supprimer" onClick={() => deleteMutation.mutate(row.id)} showInMenu />,
      ],
    },
  ];

  return (
    <>
      <PageHeader
        title="Groupes"
        subtitle="Cellules, chorales, équipes et groupes de la Mission"
        actions={
          <PermissionGuard require="MEMBERS_WRITE">
            <Button variant="contained" startIcon={<Plus size={16} />} onClick={handleCreate}>
              Nouveau groupe
            </Button>
          </PermissionGuard>
        }
      />
      <SectionCard title={`${data?.pagination?.total ?? 0} groupes`} noPadding>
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
      <FormDrawer open={open} onClose={handleClose} title={selected ? 'Modifier le groupe' : 'Créer un groupe'}>
        <GroupForm key={selected?.id ?? 'new'} group={selected} onSuccess={handleClose} onCancel={handleClose} />
      </FormDrawer>
    </>
  );
}
