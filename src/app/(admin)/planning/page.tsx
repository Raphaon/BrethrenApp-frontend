'use client';

import { useState } from 'react';
import {
  Autocomplete, Box, Button, Chip, CircularProgress, Divider, Drawer, FormControl, IconButton,
  InputLabel, List, ListItem, ListItemText, MenuItem, Select, Stack, TextField,
  Tooltip, Typography,
} from '@mui/material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { CalendarDays, Eye, Pencil, Plus, Send, Trash2, UserPlus } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { ApiPaginatedResponse, ApiResponse } from '@/types/api.types';
import { useAssembliesForSelect } from '@/hooks/select/useAssembliesForSelect';

interface ServiceAssignment {
  id: string;
  userId: string;
  role: string;
  status: string;
  user: { id: string; email?: string | null; firstName: string; lastName: string };
}

interface ServicePlan {
  id: string;
  title: string;
  date: string;
  startTime?: string | null;
  endTime?: string | null;
  location?: string | null;
  status: 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
  assembly: { id: string; name: string };
  program?: { id: string; name: string } | null;
  _count?: { assignments: number };
  assignments?: ServiceAssignment[];
}

interface AssignableUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar?: string | null;
}

const STATUS_COLORS: Record<string, 'default' | 'warning' | 'success' | 'error'> = {
  DRAFT: 'warning', PUBLISHED: 'success', ARCHIVED: 'default',
};
const STATUS_LABELS: Record<string, string> = {
  DRAFT: 'Brouillon', PUBLISHED: 'Publié', ARCHIVED: 'Archivé',
};
const ASSIGN_STATUS: Record<string, { label: string; color: 'default' | 'success' | 'error' | 'warning' }> = {
  PENDING: { label: 'En attente', color: 'warning' },
  CONFIRMED: { label: 'Confirmé', color: 'success' },
  DECLINED: { label: 'Refusé', color: 'error' },
  REPLACED: { label: 'Remplacé', color: 'default' },
  DONE: { label: 'Fait', color: 'success' },
};

const COMMON_ROLES = ['Prédicateur', 'Modérateur', 'Conducteur de louange', 'Intercesseur', 'Lecteur', 'Son', 'Accueil', 'Caméra'];

function PlanForm({ plan, onSuccess, onCancel }: { plan?: ServicePlan; onSuccess: () => void; onCancel: () => void }) {
  const qc = useQueryClient();
  const { data: assemblies = [], isLoading: assembliesLoading } = useAssembliesForSelect();
  const { control, handleSubmit, formState: { isSubmitting } } = useForm({
    defaultValues: {
      title: plan?.title ?? '',
      assemblyId: plan?.assembly?.id ?? '',
      date: plan?.date ? plan.date.split('T')[0] : '',
      startTime: plan?.startTime ?? '',
      endTime: plan?.endTime ?? '',
      location: plan?.location ?? '',
    },
  });

  const onSubmit = async (data: any) => {
    const payload = { ...data, startTime: data.startTime || null, endTime: data.endTime || null };
    if (plan) delete payload.assemblyId;
    if (plan) await api.patch(E.servicePlanning.detail(plan.id), payload);
    else await api.post(E.servicePlanning.list, payload);
    await qc.invalidateQueries({ queryKey: ['service-plans'] });
    onSuccess();
  };

  return (
    <Box component="form" onSubmit={handleSubmit(onSubmit)} display="flex" flexDirection="column" gap={2} p={1}>
      <Controller name="title" control={control} rules={{ required: true }} render={({ field }) => (
        <TextField {...field} label="Titre du service" size="small" fullWidth required />
      )} />
      {!plan && (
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
                label="Assemblée concernée"
                size="small"
                required
                error={!!fieldState.error}
                helperText={fieldState.error ? 'Choisissez l’assemblée liée à ce service.' : undefined}
              />
            )}
          />
        )} />
      )}
      <Controller name="date" control={control} rules={{ required: true }} render={({ field }) => (
        <TextField {...field} label="Date" type="date" size="small" fullWidth required InputLabelProps={{ shrink: true }} />
      )} />
      <Stack direction="row" spacing={1}>
        <Controller name="startTime" control={control} render={({ field }) => (
          <TextField {...field} label="Début" size="small" fullWidth placeholder="09:00" />
        )} />
        <Controller name="endTime" control={control} render={({ field }) => (
          <TextField {...field} label="Fin" size="small" fullWidth placeholder="12:00" />
        )} />
      </Stack>
      <Controller name="location" control={control} render={({ field }) => (
        <TextField {...field} label="Lieu" size="small" fullWidth />
      )} />
      <Stack direction="row" spacing={1} justifyContent="flex-end" mt={1}>
        <Button onClick={onCancel}>Annuler</Button>
        <Button type="submit" variant="contained" disabled={isSubmitting}>
          {isSubmitting ? <CircularProgress size={18} /> : plan ? 'Modifier' : 'Créer'}
        </Button>
      </Stack>
    </Box>
  );
}

export default function PlanningPage() {
  const [formOpen, setFormOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selected, setSelected] = useState<ServicePlan | undefined>();
  const [page, setPage] = useState(0);
  const [addRole, setAddRole] = useState('');
  const [addUserId, setAddUserId] = useState('');
  const [userSearch, setUserSearch] = useState('');
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ['service-plans', page],
    queryFn: () => api.get<ApiPaginatedResponse<ServicePlan>>(E.servicePlanning.list, { params: { page: page + 1, limit: 20 } }).then((r) => r.data),
  });

  const { data: detailData } = useQuery({
    queryKey: ['service-plan', selected?.id],
    queryFn: () => api.get<ApiResponse<ServicePlan>>(E.servicePlanning.detail(selected!.id)).then((r) => r.data.data),
    enabled: !!selected && detailOpen,
  });

  const { data: assignableUsers = [], isLoading: assignableUsersLoading } = useQuery({
    queryKey: ['service-planning', 'assignable-users', userSearch],
    queryFn: () =>
      api.get<ApiResponse<AssignableUser[]>>(E.servicePlanning.assignableUsers, {
        params: { search: userSearch || undefined },
      }).then((r) => r.data.data),
    enabled: detailOpen,
    staleTime: 30_000,
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => api.delete(E.servicePlanning.detail(id)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['service-plans'] }),
  });

  const publishMutation = useMutation({
    mutationFn: (id: string) => api.post(E.servicePlanning.publish(id)),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['service-plans'] }); qc.invalidateQueries({ queryKey: ['service-plan', selected?.id] }); },
  });

  const assignMutation = useMutation({
    mutationFn: ({ planId, userId, role }: { planId: string; userId: string; role: string }) =>
      api.post(E.servicePlanning.assignments(planId), { userId, role }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['service-plan', selected?.id] });
      setAddRole('');
      setAddUserId('');
      setUserSearch('');
    },
  });

  const removeAssignmentMutation = useMutation({
    mutationFn: ({ planId, aId }: { planId: string; aId: string }) => api.delete(E.servicePlanning.removeAssignment(planId, aId)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['service-plan', selected?.id] }),
  });

  const handleCreate = () => { setSelected(undefined); setFormOpen(true); };
  const handleEdit = (p: ServicePlan) => { setSelected(p); setFormOpen(true); };
  const handleDetail = (p: ServicePlan) => { setSelected(p); setDetailOpen(true); };

  const columns: GridColDef<ServicePlan>[] = [
    {
      field: 'title', headerName: 'Service', flex: 1.5, minWidth: 200,
      renderCell: ({ row }) => (
        <Stack>
          <Typography variant="body2" fontWeight={600}>{row.title}</Typography>
          <Typography variant="caption" color="text.secondary">{row.assembly.name}</Typography>
        </Stack>
      ),
    },
    {
      field: 'date', headerName: 'Date', width: 130,
      renderCell: ({ value }) => new Date(value).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }),
    },
    { field: 'startTime', headerName: 'Heure', width: 100, renderCell: ({ row }) => row.startTime ? `${row.startTime}–${row.endTime ?? '?'}` : '—' },
    { field: 'location', headerName: 'Lieu', width: 140, renderCell: ({ value }) => value ?? '—' },
    {
      field: '_count', headerName: 'Intervenants', width: 110, align: 'center',
      renderCell: ({ value }) => <Chip label={value?.assignments ?? 0} size="small" color="primary" variant="outlined" />,
    },
    {
      field: 'status', headerName: 'Statut', width: 110,
      renderCell: ({ value }) => <Chip label={STATUS_LABELS[value] ?? value} size="small" color={STATUS_COLORS[value] ?? 'default'} />,
    },
    {
      field: 'actions', type: 'actions', width: 120,
      getActions: ({ row }) => [
        <GridActionsCellItem key="detail" icon={<Tooltip title="Détail"><Eye size={16} /></Tooltip>} label="Détail" onClick={() => handleDetail(row)} />,
        <GridActionsCellItem key="edit" icon={<Tooltip title="Modifier"><Pencil size={16} /></Tooltip>} label="Modifier" onClick={() => handleEdit(row)} />,
        ...(row.status === 'DRAFT' ? [
          <GridActionsCellItem key="publish" icon={<Tooltip title="Publier"><Send size={16} /></Tooltip>} label="Publier" onClick={() => publishMutation.mutate(row.id)} />,
        ] : []),
        <GridActionsCellItem key="delete" icon={<Tooltip title="Supprimer"><Trash2 size={16} /></Tooltip>} label="Supprimer" onClick={() => deleteMutation.mutate(row.id)} showInMenu />,
      ],
    },
  ];

  const detail = detailData ?? selected;

  return (
    <>
      <PageHeader
        title="Planning de service"
        subtitle="Organisez et publiez les plans de service, affectez les intervenants"
        actions={
          <PermissionGuard require="EVENTS_WRITE">
            <Button variant="contained" startIcon={<Plus size={16} />} onClick={handleCreate}>Nouveau service</Button>
          </PermissionGuard>
        }
      />

      <SectionCard title={`${data?.pagination?.total ?? 0} plans de service`} noPadding>
        <DataGrid
          rows={data?.data ?? []}
          columns={columns}
          loading={isLoading}
          paginationMode="server"
          rowCount={data?.pagination?.total ?? 0}
          paginationModel={{ page, pageSize: 20 }}
          onPaginationModelChange={({ page: p }) => setPage(p)}
          pageSizeOptions={[20]}
          disableRowSelectionOnClick
          autoHeight
          sx={{ border: 0 }}
        />
      </SectionCard>

      {/* Formulaire create/edit */}
      <FormDrawer open={formOpen} onClose={() => setFormOpen(false)} title={selected ? 'Modifier le service' : 'Créer un plan de service'}>
        <PlanForm key={selected?.id ?? 'new'} plan={selected} onSuccess={() => setFormOpen(false)} onCancel={() => setFormOpen(false)} />
      </FormDrawer>

      {/* Panneau de détail avec affectations */}
      <Drawer anchor="right" open={detailOpen} onClose={() => setDetailOpen(false)} PaperProps={{ sx: { width: { xs: '100%', sm: 480 }, p: 3 } }}>
        {detail && (
          <>
            <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
              <Box>
                <Typography variant="h6" fontWeight={700}>{detail.title}</Typography>
                <Typography variant="caption" color="text.secondary">
                  {new Date(detail.date).toLocaleDateString('fr-FR', { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' })}
                  {detail.startTime && ` · ${detail.startTime}–${detail.endTime ?? '?'}`}
                </Typography>
              </Box>
              <Chip label={STATUS_LABELS[detail.status]} color={STATUS_COLORS[detail.status]} size="small" />
            </Stack>

            {detail.status === 'DRAFT' && (
              <Button variant="contained" startIcon={<Send size={14} />} size="small" fullWidth sx={{ mb: 2 }}
                onClick={() => publishMutation.mutate(detail.id)} disabled={publishMutation.isPending}>
                Publier et notifier les intervenants
              </Button>
            )}

            <Divider sx={{ mb: 2 }} />
            <Typography variant="subtitle2" fontWeight={700} mb={1}>Intervenants</Typography>

            <List dense disablePadding>
              {(detail.assignments ?? []).map((a) => (
                <ListItem key={a.id} disableGutters secondaryAction={
                  <Tooltip title="Retirer cet intervenant">
                    <IconButton size="small" onClick={() => removeAssignmentMutation.mutate({ planId: detail.id, aId: a.id })}>
                      <Trash2 size={14} />
                    </IconButton>
                  </Tooltip>
                }>
                  <ListItemText
                    primary={`${a.user.firstName} ${a.user.lastName}`}
                    secondary={
                      <Stack direction="row" spacing={1} alignItems="center" component="span">
                        <span>{a.role}</span>
                        {a.user.email && <span>{a.user.email}</span>}
                        <Chip label={ASSIGN_STATUS[a.status]?.label} color={ASSIGN_STATUS[a.status]?.color} size="small" />
                      </Stack>
                    }
                    secondaryTypographyProps={{ component: 'span' }}
                  />
                </ListItem>
              ))}
              {(detail.assignments ?? []).length === 0 && (
                <Typography variant="body2" color="text.secondary" py={1}>Aucun intervenant affecté</Typography>
              )}
            </List>

            {detail.status === 'DRAFT' && (
              <>
                <Divider sx={{ my: 2 }} />
                <Typography variant="subtitle2" fontWeight={700} mb={1}>Affecter un intervenant</Typography>
                <Stack spacing={1}>
                  <FormControl size="small" fullWidth>
                    <InputLabel>Rôle</InputLabel>
                    <Select value={addRole} onChange={(e) => setAddRole(e.target.value)} label="Rôle">
                      {COMMON_ROLES.map((r) => <MenuItem key={r} value={r}>{r}</MenuItem>)}
                    </Select>
                  </FormControl>
                  <Autocomplete
                    options={assignableUsers}
                    loading={assignableUsersLoading}
                    value={assignableUsers.find((u) => u.id === addUserId) ?? null}
                    inputValue={userSearch}
                    onInputChange={(_, value) => setUserSearch(value)}
                    onChange={(_, option) => {
                      setAddUserId(option?.id ?? '');
                      setUserSearch(option ? `${option.firstName} ${option.lastName} · ${option.email}` : '');
                    }}
                    getOptionLabel={(option) => `${option.firstName} ${option.lastName} · ${option.email}`}
                    isOptionEqualToValue={(option, value) => option.id === value.id}
                    noOptionsText="Aucun utilisateur trouvé"
                    renderInput={(params) => (
                      <TextField {...params} size="small" label="Intervenant" placeholder="Rechercher par email" />
                    )}
                  />
                  <Button
                    variant="outlined" startIcon={<UserPlus size={14} />} size="small"
                    disabled={!addRole || !addUserId || assignMutation.isPending}
                    onClick={() => assignMutation.mutate({ planId: detail.id, userId: addUserId, role: addRole })}
                  >
                    Affecter
                  </Button>
                </Stack>
              </>
            )}
          </>
        )}
      </Drawer>
    </>
  );
}
