'use client';

import { useState } from 'react';
import { useParams } from 'next/navigation';
import {
  Box, Button, CircularProgress, Typography, Avatar, Chip, Divider, Stack,
  IconButton, Tooltip, Grid, Paper,
} from '@mui/material';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { ErrorState } from '@/components/ui/ErrorState';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Pencil, Printer, Plus, Trash2 } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { ApiResponse } from '@/types/api.types';
import { Pastor, PastorSpouse, PastorChild, PastorDiploma } from '@/types/pastor.types';
import { PastorForm } from '@/features/pastors/components/PastorForm';
import { SpouseForm } from '@/features/pastors/components/SpouseForm';
import { ChildForm } from '@/features/pastors/components/ChildForm';
import { DiplomaForm } from '@/features/pastors/components/DiplomaForm';

const DIPLOMA_LABELS: Record<string, string> = {
  BACCALAUREAT: 'Baccalauréat',
  LICENCE: 'Licence',
  MASTER: 'Master',
  DOCTORAT: 'Doctorat',
  DIPLOME_THEOLOGIE: 'Diplôme de Théologie',
  CERTIFICAT_THEOLOGIE: 'Certificat de Théologie',
  AUTRE: 'Autre',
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

export default function PastorDetailPage() {
  const { id = '' } = useParams<{ id: string }>() ?? {};
  const qc = useQueryClient();
  const [editOpen, setEditOpen] = useState(false);
  const [spouseOpen, setSpouseOpen] = useState(false);
  const [childOpen, setChildOpen] = useState(false);
  const [diplomaOpen, setDiplomaOpen] = useState(false);

  const { data: res, isLoading, isError, refetch } = useQuery({
    queryKey: ['pastor', id],
    queryFn: () => api.get<ApiResponse<Pastor>>(E.pastors.detail(id)).then((r) => r.data),
    enabled: !!id,
  });

  const deleteChild = useMutation({
    mutationFn: (childId: string) => api.delete(E.pastors.child(id, childId)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['pastor', id] }),
  });

  const deleteDiploma = useMutation({
    mutationFn: (diplomaId: string) => api.delete(E.pastors.diploma(id, diplomaId)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['pastor', id] }),
  });

  const deleteSpouse = useMutation({
    mutationFn: () => api.delete(E.pastors.spouse(id)),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['pastor', id] }),
  });

  const handlePrint = () => window.print();

  if (isLoading) return <Box display="flex" justifyContent="center" py={8}><CircularProgress /></Box>;
  if (isError || !res?.data) return <ErrorState onRetry={refetch} />;

  const pastor = res.data;
  const m = pastor.member;
  const fullName = `${pastor.title ? pastor.title + ' ' : ''}${m.firstName} ${m.lastName}`;

  return (
    <>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          .print-page { padding: 24px; }
          body { background: white; }
          .MuiPaper-root { box-shadow: none !important; border: 1px solid #ddd; }
        }
      `}</style>

      <Box className="no-print">
        <PageHeader
          title={fullName}
          subtitle={pastor.assembly?.name ?? 'Sans affectation'}
          actions={
            <Box display="flex" gap={1} alignItems="center">
              <StatusBadge status={pastor.status} />
              <Tooltip title="Imprimer la fiche">
                <IconButton onClick={handlePrint}><Printer size={18} /></IconButton>
              </Tooltip>
              <PermissionGuard require="PASTORS_WRITE">
                <Button variant="outlined" size="small" startIcon={<Pencil size={14} />} onClick={() => setEditOpen(true)}>Modifier</Button>
              </PermissionGuard>
            </Box>
          }
        />
      </Box>

      {/* ── PRINTABLE CARD ────────────────────────────────────────── */}
      <Box className="print-page">

        {/* Header identité */}
        <SectionCard title="Identité du pasteur">
          <Grid container spacing={2} alignItems="center">
            <Grid item>
              <Avatar sx={{ width: 80, height: 80, fontSize: 28, bgcolor: 'primary.main' }}>
                {m.firstName?.charAt(0)}{m.lastName?.charAt(0)}
              </Avatar>
            </Grid>
            <Grid item xs>
              <Typography variant="h5" fontWeight={700}>{fullName}</Typography>
              <Typography variant="body2" color="text.secondary">Matricule : <strong>{m.matricule}</strong></Typography>
              <Box display="flex" gap={1} mt={0.5}>
                <StatusBadge status={pastor.status} />
                {pastor.assembly?.district?.region && (
                  <Chip size="small" label={pastor.assembly.district.region.name} />
                )}
              </Box>
            </Grid>
            <Grid item xs={12} sm="auto">
              <Stack spacing={0.5} alignItems={{ sm: 'flex-end' }}>
                {pastor.yearsService !== null && pastor.yearsService !== undefined && (
                  <Chip label={`${pastor.yearsService} ans de service`} color="primary" size="small" />
                )}
                {pastor.yearsRemaining !== null && pastor.yearsRemaining !== undefined && (
                  <Chip label={`${pastor.yearsRemaining} ans restants`} size="small" />
                )}
                {pastor.retirementDate && (
                  <Typography variant="caption" color="text.secondary">Retraite : {fmt(pastor.retirementDate)}</Typography>
                )}
              </Stack>
            </Grid>
          </Grid>
        </SectionCard>

        {/* Informations personnelles */}
        <SectionCard title="Informations personnelles">
          <Grid container spacing={2}>
            <Grid item xs={6} sm={3}><InfoRow label="Prénom" value={m.firstName} /></Grid>
            <Grid item xs={6} sm={3}><InfoRow label="Nom" value={m.lastName} /></Grid>
            <Grid item xs={6} sm={3}><InfoRow label="Date de naissance" value={fmt(m.birthDate)} /></Grid>
            <Grid item xs={6} sm={3}><InfoRow label="Genre" value={m.gender === 'MALE' ? 'Homme' : 'Femme'} /></Grid>
            <Grid item xs={6} sm={3}><InfoRow label="Téléphone" value={m.phone} /></Grid>
            <Grid item xs={6} sm={3}><InfoRow label="Email" value={m.email} /></Grid>
            <Grid item xs={6} sm={3}><InfoRow label="Adresse" value={m.address} /></Grid>
            <Grid item xs={6} sm={3}><InfoRow label="Profession" value={m.profession} /></Grid>
            <Grid item xs={6} sm={3}><InfoRow label="Situation matrimoniale" value={m.maritalStatus} /></Grid>
            <Grid item xs={6} sm={3}><InfoRow label="Date d'ordination" value={fmt(pastor.ordainedAt)} /></Grid>
          </Grid>
        </SectionCard>

        {/* Affectation */}
        <SectionCard title="Affectation actuelle">
          <Grid container spacing={2}>
            <Grid item xs={6} sm={3}><InfoRow label="Assemblée" value={pastor.assembly?.name} /></Grid>
            <Grid item xs={6} sm={3}><InfoRow label="District" value={pastor.assembly?.district?.name} /></Grid>
            <Grid item xs={6} sm={3}><InfoRow label="Région" value={pastor.assembly?.district?.region?.name} /></Grid>
            <Grid item xs={6} sm={3}><InfoRow label="Code région" value={pastor.assembly?.district?.region?.code} /></Grid>
          </Grid>
        </SectionCard>

        {/* Historique des affectations */}
        {(pastor.assignments?.length ?? 0) > 0 && (
          <SectionCard title="Historique des affectations">
            {(pastor.assignments ?? []).map((a) => (
              <Box key={a.id} display="flex" justifyContent="space-between" alignItems="center" py={0.5}>
                <Box>
                  <Typography variant="body2" fontWeight={500}>
                    {a.assembly?.name ?? a.district?.name ?? a.region?.name ?? '—'}
                    {a.role && ` — ${a.role}`}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {fmt(a.startDate)} → {a.endDate ? fmt(a.endDate) : 'En cours'}
                  </Typography>
                </Box>
                <StatusBadge status={a.status} />
              </Box>
            ))}
          </SectionCard>
        )}

        {/* Épouse */}
        <SectionCard
          title="Épouse"
          action={
            <PermissionGuard require="PASTORS_WRITE">
              <Box display="flex" gap={1} className="no-print">
                <Button size="small" startIcon={<Pencil size={13} />} onClick={() => setSpouseOpen(true)}>
                  {pastor.spouse ? 'Modifier' : 'Ajouter'}
                </Button>
                {pastor.spouse && (
                  <IconButton size="small" color="error" onClick={() => deleteSpouse.mutate()}>
                    <Trash2 size={14} />
                  </IconButton>
                )}
              </Box>
            </PermissionGuard>
          }
        >
          {pastor.spouse ? (
            <Grid container spacing={2}>
              <Grid item xs={6} sm={3}><InfoRow label="Prénom" value={pastor.spouse.firstName} /></Grid>
              <Grid item xs={6} sm={3}><InfoRow label="Nom" value={pastor.spouse.lastName} /></Grid>
              <Grid item xs={6} sm={3}><InfoRow label="Date de naissance" value={fmt(pastor.spouse.birthDate)} /></Grid>
              <Grid item xs={6} sm={3}><InfoRow label="Téléphone" value={pastor.spouse.phone} /></Grid>
              <Grid item xs={6} sm={3}><InfoRow label="Email" value={pastor.spouse.email} /></Grid>
              <Grid item xs={6} sm={3}><InfoRow label="Profession" value={pastor.spouse.profession} /></Grid>
              {pastor.spouse.notes && <Grid item xs={12}><InfoRow label="Notes" value={pastor.spouse.notes} /></Grid>}
            </Grid>
          ) : (
            <Typography variant="body2" color="text.secondary">Aucune épouse enregistrée.</Typography>
          )}
        </SectionCard>

        {/* Enfants */}
        <SectionCard
          title={`Enfants (${pastor.children?.length ?? 0})`}
          action={
            <PermissionGuard require="PASTORS_WRITE">
              <Button size="small" startIcon={<Plus size={13} />} onClick={() => setChildOpen(true)} className="no-print">
                Ajouter
              </Button>
            </PermissionGuard>
          }
        >
          {(pastor.children?.length ?? 0) === 0 ? (
            <Typography variant="body2" color="text.secondary">Aucun enfant enregistré.</Typography>
          ) : (
            <Stack spacing={1}>
              {(pastor.children ?? []).map((child, idx) => (
                <Box key={child.id} display="flex" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="body2" fontWeight={500}>
                      {idx + 1}. {child.firstName} {child.lastName} ({child.gender === 'MALE' ? 'M' : 'F'})
                    </Typography>
                    {child.birthDate && (
                      <Typography variant="caption" color="text.secondary">Né(e) le {fmt(child.birthDate)}</Typography>
                    )}
                  </Box>
                  <PermissionGuard require="PASTORS_WRITE">
                    <IconButton size="small" color="error" onClick={() => deleteChild.mutate(child.id)} className="no-print">
                      <Trash2 size={14} />
                    </IconButton>
                  </PermissionGuard>
                </Box>
              ))}
            </Stack>
          )}
        </SectionCard>

        {/* Diplômes */}
        <SectionCard
          title="Formation & Diplômes"
          action={
            <PermissionGuard require="PASTORS_WRITE">
              <Button size="small" startIcon={<Plus size={13} />} onClick={() => setDiplomaOpen(true)} className="no-print">
                Ajouter
              </Button>
            </PermissionGuard>
          }
        >
          {(pastor.diplomas?.length ?? 0) === 0 ? (
            <Typography variant="body2" color="text.secondary">Aucun diplôme enregistré.</Typography>
          ) : (
            <Stack spacing={1}>
              {(pastor.diplomas ?? []).map((d) => (
                <Box key={d.id} display="flex" justifyContent="space-between" alignItems="flex-start">
                  <Box>
                    <Typography variant="body2" fontWeight={500}>
                      {DIPLOMA_LABELS[d.type] ?? d.type} — {d.title}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {[d.institution, d.year].filter(Boolean).join(' · ')}
                    </Typography>
                    {d.notes && <Typography variant="caption" display="block" color="text.secondary">{d.notes}</Typography>}
                  </Box>
                  <PermissionGuard require="PASTORS_WRITE">
                    <IconButton size="small" color="error" onClick={() => deleteDiploma.mutate(d.id)} className="no-print">
                      <Trash2 size={14} />
                    </IconButton>
                  </PermissionGuard>
                </Box>
              ))}
            </Stack>
          )}
        </SectionCard>

      </Box>

      {/* Drawers */}
      <FormDrawer open={editOpen} onClose={() => setEditOpen(false)} title="Modifier le pasteur">
        <PastorForm pastor={pastor} onSuccess={() => { setEditOpen(false); void refetch(); }} onCancel={() => setEditOpen(false)} />
      </FormDrawer>

      <FormDrawer open={spouseOpen} onClose={() => setSpouseOpen(false)} title={pastor.spouse ? "Modifier l'épouse" : "Ajouter l'épouse"}>
        <SpouseForm pastorId={id} spouse={pastor.spouse ?? null} onSuccess={() => { setSpouseOpen(false); void refetch(); }} onCancel={() => setSpouseOpen(false)} />
      </FormDrawer>

      <FormDrawer open={childOpen} onClose={() => setChildOpen(false)} title="Ajouter un enfant">
        <ChildForm pastorId={id} onSuccess={() => { setChildOpen(false); void refetch(); }} onCancel={() => setChildOpen(false)} />
      </FormDrawer>

      <FormDrawer open={diplomaOpen} onClose={() => setDiplomaOpen(false)} title="Ajouter un diplôme">
        <DiplomaForm pastorId={id} onSuccess={() => { setDiplomaOpen(false); void refetch(); }} onCancel={() => setDiplomaOpen(false)} />
      </FormDrawer>
    </>
  );
}
