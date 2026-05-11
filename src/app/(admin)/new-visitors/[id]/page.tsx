'use client';

import { useState, ReactNode } from 'react';
import { useParams } from 'next/navigation';
import {
  Box, Button, CircularProgress, Typography, Chip, IconButton, Tooltip,
  Grid, TextField, Select, MenuItem, FormControl, InputLabel, Paper,
} from '@mui/material';
import Timeline from '@mui/lab/Timeline';
import TimelineItem from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import TimelineDot from '@mui/lab/TimelineDot';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { ErrorState } from '@/components/ui/ErrorState';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Pencil, Plus, Trash2, Phone, MessageSquare, Home, Star } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { ApiResponse } from '@/types/api.types';
import { NewVisitor } from '@/types/pastor.types';
import { NewVisitorForm } from '@/features/new-visitors/components/NewVisitorForm';

const STATUS_LABELS: Record<string, string> = {
  NEW: 'Nouveau', CONTACTED: 'Contacté', FOLLOWING_UP: 'En suivi', INTEGRATED: 'Intégré', INACTIVE: 'Inactif',
};
const STATUS_COLORS: Record<string, 'default' | 'primary' | 'info' | 'success' | 'error'> = {
  NEW: 'default', CONTACTED: 'primary', FOLLOWING_UP: 'info', INTEGRATED: 'success', INACTIVE: 'error',
};
const CONTACT_TYPE_LABELS: Record<string, string> = {
  FIRST_CALL: '1er appel', SECOND_CALL: '2ème appel', THIRD_CALL: '3ème appel',
  OTHER_CALL: 'Autre appel', VISIT: 'Visite', WELCOME_MESSAGE: 'Message de bienvenue', OTHER: 'Autre',
};
const CONTACT_TYPE_ICONS: Record<string, ReactNode> = {
  FIRST_CALL: <Phone size={14} />, SECOND_CALL: <Phone size={14} />, THIRD_CALL: <Phone size={14} />,
  OTHER_CALL: <Phone size={14} />, VISIT: <Home size={14} />,
  WELCOME_MESSAGE: <Star size={14} />, OTHER: <MessageSquare size={14} />,
};

function fmt(d?: string | null) {
  if (!d) return '—';
  return format(new Date(d), 'dd MMMM yyyy', { locale: fr });
}

function InfoRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <Typography variant="body2" fontWeight={500}>{value || '—'}</Typography>
    </Box>
  );
}

export default function NewVisitorDetailPage() {
  const { id = '' } = useParams<{ id: string }>() ?? {};
  const qc = useQueryClient();
  const [editOpen, setEditOpen] = useState(false);
  const [contactType, setContactType] = useState('FIRST_CALL');
  const [contactDate, setContactDate] = useState('');
  const [contactNotes, setContactNotes] = useState('');
  const [contactedBy, setContactedBy] = useState('');

  const { data, isLoading, isError, refetch } = useQuery<ApiResponse<NewVisitor>>({
    queryKey: ['newVisitors', 'detail', id],
    queryFn: () => api.get<ApiResponse<NewVisitor>>(E.newVisitors.detail(id)).then((r) => r.data),
    enabled: !!id,
  });

  const addContact = useMutation({
    mutationFn: (dto: object) => api.post(E.newVisitors.contacts(id), dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['newVisitors', 'detail', id] });
      setContactNotes('');
      setContactedBy('');
      setContactDate('');
    },
  });

  const deleteContact = useMutation({
    mutationFn: (contactId: string) => api.delete(E.newVisitors.contact(id, contactId)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['newVisitors', 'detail', id] }),
  });

  if (isLoading) return <Box display="flex" justifyContent="center" py={8}><CircularProgress /></Box>;
  if (isError || !data?.data) return <ErrorState onRetry={refetch} />;

  const visitor = data.data;
  const fullName = `${visitor.firstName} ${visitor.lastName}`;

  const handleAddContact = () => {
    addContact.mutate({
      contactType,
      contactDate: contactDate || undefined,
      notes: contactNotes || undefined,
      contactedBy: contactedBy || undefined,
    });
  };

  return (
    <>
      <PageHeader
        title={fullName}
        subtitle={visitor.assembly?.name ?? 'Sans assemblée'}
        actions={
          <Box display="flex" gap={1} alignItems="center">
            <Chip
              label={STATUS_LABELS[visitor.status] ?? visitor.status}
              color={STATUS_COLORS[visitor.status] ?? 'default'}
              size="small"
            />
            <PermissionGuard require="MEMBERS_WRITE">
              <Button variant="outlined" size="small" startIcon={<Pencil size={14} />} onClick={() => setEditOpen(true)}>
                Modifier
              </Button>
            </PermissionGuard>
          </Box>
        }
      />

      <SectionCard title="Informations personnelles">
        <Grid container spacing={2}>
          <Grid item xs={6} sm={3}><InfoRow label="Prénom" value={visitor.firstName} /></Grid>
          <Grid item xs={6} sm={3}><InfoRow label="Nom" value={visitor.lastName} /></Grid>
          <Grid item xs={6} sm={3}><InfoRow label="Genre" value={visitor.gender === 'MALE' ? 'Homme' : 'Femme'} /></Grid>
          <Grid item xs={6} sm={3}><InfoRow label="Date de naissance" value={fmt(visitor.birthDate)} /></Grid>
          <Grid item xs={6} sm={3}><InfoRow label="Téléphone" value={visitor.phone} /></Grid>
          <Grid item xs={6} sm={3}><InfoRow label="Email" value={visitor.email} /></Grid>
          <Grid item xs={6} sm={3}><InfoRow label="Adresse" value={visitor.address} /></Grid>
          <Grid item xs={6} sm={3}><InfoRow label="1ère visite" value={fmt(visitor.firstVisitDate)} /></Grid>
          {visitor.notes && <Grid item xs={12}><InfoRow label="Notes" value={visitor.notes} /></Grid>}
        </Grid>
      </SectionCard>

      {/* Suivi des contacts */}
      <SectionCard
        title={`Historique des contacts (${visitor.contacts?.length ?? 0})`}
        action={
          <PermissionGuard require="MEMBERS_WRITE">
            <Button size="small" startIcon={<Plus size={13} />} onClick={() => {}}>
              Ajouter
            </Button>
          </PermissionGuard>
        }
      >
        <PermissionGuard require="MEMBERS_WRITE">
          <Paper variant="outlined" sx={{ p: 2, mb: 2 }}>
            <Typography variant="subtitle2" gutterBottom>Enregistrer un contact</Typography>
            <Grid container spacing={2} alignItems="flex-end">
              <Grid item xs={12} sm={3}>
                <FormControl size="small" fullWidth>
                  <InputLabel>Type</InputLabel>
                  <Select value={contactType} label="Type" onChange={(e) => setContactType(e.target.value)}>
                    {Object.entries(CONTACT_TYPE_LABELS).map(([k, v]) => (
                      <MenuItem key={k} value={k}>{v}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={2}>
                <TextField
                  size="small" fullWidth label="Date" type="date"
                  value={contactDate} onChange={(e) => setContactDate(e.target.value)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} sm={2}>
                <TextField
                  size="small" fullWidth label="Contacté par"
                  value={contactedBy} onChange={(e) => setContactedBy(e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  size="small" fullWidth label="Notes"
                  value={contactNotes} onChange={(e) => setContactNotes(e.target.value)}
                />
              </Grid>
              <Grid item xs={12} sm={2}>
                <Button
                  variant="contained" size="small" fullWidth
                  onClick={handleAddContact}
                  disabled={addContact.isPending}
                >
                  Enregistrer
                </Button>
              </Grid>
            </Grid>
          </Paper>
        </PermissionGuard>

        {(visitor.contacts?.length ?? 0) === 0 ? (
          <Typography variant="body2" color="text.secondary">Aucun contact enregistré.</Typography>
        ) : (
          <Timeline sx={{ p: 0 }}>
            {(visitor.contacts ?? []).map((c, idx) => (
              <TimelineItem key={c.id} sx={{ '&::before': { display: 'none' } }}>
                <TimelineSeparator>
                  <TimelineDot color="primary" variant="outlined" sx={{ p: 0.5 }}>
                    {CONTACT_TYPE_ICONS[c.contactType] ?? <MessageSquare size={14} />}
                  </TimelineDot>
                  {idx < (visitor.contacts?.length ?? 0) - 1 && <TimelineConnector />}
                </TimelineSeparator>
                <TimelineContent sx={{ pb: 2 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                    <Box>
                      <Typography variant="body2" fontWeight={600}>
                        {CONTACT_TYPE_LABELS[c.contactType] ?? c.contactType}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {fmt(c.contactDate)}
                        {c.contactedBy && ` · par ${c.contactedBy}`}
                      </Typography>
                      {c.notes && (
                        <Typography variant="body2" color="text.secondary" mt={0.5}>{c.notes}</Typography>
                      )}
                    </Box>
                    <PermissionGuard require="MEMBERS_WRITE">
                      <Tooltip title="Supprimer">
                        <IconButton size="small" color="error" onClick={() => deleteContact.mutate(c.id)}>
                          <Trash2 size={13} />
                        </IconButton>
                      </Tooltip>
                    </PermissionGuard>
                  </Box>
                </TimelineContent>
              </TimelineItem>
            ))}
          </Timeline>
        )}
      </SectionCard>

      <FormDrawer open={editOpen} onClose={() => setEditOpen(false)} title="Modifier le visiteur">
        <NewVisitorForm visitor={visitor} onSuccess={() => { setEditOpen(false); void refetch(); }} onCancel={() => setEditOpen(false)} />
      </FormDrawer>
    </>
  );
}
