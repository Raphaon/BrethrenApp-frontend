'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import {
  Box, Chip, Stack, Tab, Tabs, Typography,
} from '@mui/material';
import { ArrowLeft, Calendar, Phone, MapPin, User, AlertTriangle, Users } from 'lucide-react';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import type { Soul, SoulCulteAttendance } from '@/types/soul.types';

interface JourneyInteraction {
  id: string;
  visitorId: string;
  authorId: string;
  type: string;
  date: string;
  notes: string;
  createdAt: string;
  author?: { id: string; firstName: string; lastName: string };
}

function InfoRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <Box display="flex" gap={1} py={0.75}>
      <Typography variant="body2" color="text.secondary" minWidth={160} flexShrink={0}>
        {label}
      </Typography>
      <Typography variant="body2" fontWeight={500}>
        {value ?? '—'}
      </Typography>
    </Box>
  );
}

export default function SoulDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [tab, setTab] = useState(0);

  const { data: soul, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.souls.detail(id),
    queryFn: () => api.get<{ data: Soul }>(E.souls.detail(id)).then((r) => r.data.data),
    enabled: !!id,
  });

  const { data: followups, isLoading: followupsLoading } = useQuery({
    queryKey: queryKeys.souls.followups(id),
    queryFn: () => api.get<{ data: JourneyInteraction[] }>(E.souls.followups(id)).then((r) => r.data.data),
    enabled: !!id && tab === 1,
  });

  const { data: attendances, isLoading: attendanceLoading } = useQuery({
    queryKey: queryKeys.souls.attendance(id),
    queryFn: () => api.get<{ data: SoulCulteAttendance[] }>(E.souls.attendance(id)).then((r) => r.data.data),
    enabled: !!id && tab === 2,
  });

  const followupColumns: GridColDef<JourneyInteraction>[] = [
    {
      field: 'type',
      headerName: 'Type de contact',
      width: 160,
      renderCell: ({ value }) => <Chip label={value} size="small" variant="outlined" />,
    },
    {
      field: 'date',
      headerName: 'Date',
      width: 130,
      valueFormatter: (v) => v ? new Date(v as string).toLocaleDateString('fr-FR') : '—',
    },
    {
      field: 'author',
      headerName: 'Auteur',
      width: 180,
      valueGetter: (_val: unknown, row: JourneyInteraction) =>
        row.author ? `${row.author.firstName} ${row.author.lastName}` : '—',
    },
    { field: 'notes', headerName: 'Notes', flex: 1 },
  ];

  const attendanceColumns: GridColDef<SoulCulteAttendance>[] = [
    {
      field: 'culteDate',
      headerName: 'Date culte',
      width: 130,
      valueFormatter: (v) => v ? new Date(v as string).toLocaleDateString('fr-FR') : '—',
    },
    {
      field: 'status',
      headerName: 'Statut',
      width: 120,
      renderCell: ({ value }) => (
        <Chip
          label={value}
          size="small"
          color={value === 'PRESENT' ? 'success' : value === 'ABSENT' ? 'error' : value === 'LATE' ? 'warning' : 'info'}
        />
      ),
    },
    { field: 'absenceReason', headerName: 'Raison absence', width: 160, valueFormatter: (v) => (v as string) ?? '—' },
    {
      field: 'recordedBy',
      headerName: 'Enregistré par',
      flex: 1,
      valueGetter: (_val, row) => row.recordedBy ? `${row.recordedBy.firstName} ${row.recordedBy.lastName}` : '—',
    },
  ];

  if (isLoading) return (
    <>
      <PageHeader title="Chargement..." />
      <SectionCard><TableSkeleton rows={6} columns={2} /></SectionCard>
    </>
  );

  if (isError || !soul) return (
    <>
      <PageHeader title="Erreur" />
      <ErrorState onRetry={refetch} />
    </>
  );

  return (
    <>
      <PageHeader
        title={`${soul.firstName} ${soul.lastName}`}
        subtitle={
          <Stack direction="row" spacing={1} alignItems="center">
            <Chip label={soul.status} size="small" color={soul.riskScore >= 40 ? 'error' : 'primary'} />
            <Chip label={soul.soulType} size="small" variant="outlined" />
            <Chip
              label={`Risque: ${soul.riskScore}`}
              size="small"
              color={soul.riskScore >= 40 ? 'error' : soul.riskScore >= 20 ? 'warning' : 'success'}
              variant="outlined"
            />
          </Stack>
        }
        actions={
          <Chip
            icon={<ArrowLeft size={14} />}
            label="Retour"
            onClick={() => router.back()}
            clickable
          />
        }
      />

      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 2 }}>
        <Tab label="Informations" />
        <Tab label="Tâches de suivi" />
        <Tab label="Présences" />
      </Tabs>

      {tab === 0 && (
        <Stack spacing={2}>
          <SectionCard title="Informations personnelles" action={<User size={18} />}>
            <InfoRow label="Prénom" value={soul.firstName} />
            <InfoRow label="Nom" value={soul.lastName} />
            <InfoRow label="Genre" value={soul.gender === 'MALE' ? 'Homme' : 'Femme'} />
            <InfoRow label="Tranche d'âge" value={soul.ageRange ?? undefined} />
            <InfoRow label="Date de naissance" value={soul.birthDate ? new Date(soul.birthDate).toLocaleDateString('fr-FR') : null} />
            <InfoRow label="Langue" value={soul.language ?? undefined} />
          </SectionCard>

          <SectionCard title="Contact & Localisation" action={<Phone size={18} />}>
            <InfoRow label="Téléphone" value={soul.phone ?? undefined} />
            <InfoRow label="Téléphone 2" value={soul.phone2 ?? undefined} />
            <InfoRow label="Email" value={soul.email ?? undefined} />
            <InfoRow label="Adresse" value={soul.address ?? undefined} />
            <InfoRow label="Quartier" value={soul.neighborhood ?? undefined} />
          </SectionCard>

          <SectionCard title="Statut & Risque" action={<AlertTriangle size={18} />}>
            <InfoRow label="Statut" value={soul.status} />
            <InfoRow label="Type" value={soul.soulType} />
            <InfoRow label="Score risque" value={String(soul.riskScore)} />
            <InfoRow label="Absences consécutives" value={String(soul.consecutiveAbsences)} />
            <InfoRow label="Dernier contact" value={soul.lastContactDate ? new Date(soul.lastContactDate).toLocaleDateString('fr-FR') : null} />
            <InfoRow label="Dernier culte" value={soul.lastCulteDate ? new Date(soul.lastCulteDate).toLocaleDateString('fr-FR') : null} />
            <InfoRow label="1ère visite" value={new Date(soul.firstVisitDate).toLocaleDateString('fr-FR')} />
          </SectionCard>

          <SectionCard title="Famille de disciples & Accompagnateur" action={<Users size={18} />}>
            <InfoRow label="Famille de disciples" value={soul.familyOfDisciples?.name ?? undefined} />
            <InfoRow
              label="Accompagnateur principal"
              value={soul.primaryMaker?.member ? `${soul.primaryMaker.member.firstName} ${soul.primaryMaker.member.lastName}` : undefined}
            />
            <InfoRow
              label="Accompagnateur secondaire"
              value={soul.secondaryMaker?.member ? `${soul.secondaryMaker.member.firstName} ${soul.secondaryMaker.member.lastName}` : undefined}
            />
            <InfoRow label="Assemblée" value={soul.assembly?.name ?? undefined} />
          </SectionCard>

          <SectionCard title="Divers" action={<Calendar size={18} />}>
            <InfoRow label="Transport nécessaire" value={soul.transportNeeded ? 'Oui' : 'Non'} />
            <InfoRow label="Prière nécessaire" value={soul.prayerNeeded ? 'Oui' : 'Non'} />
            <InfoRow label="Consentement contact" value={soul.consentToContact ? 'Oui' : 'Non'} />
            <InfoRow label="Type inviteur" value={soul.inviterType ?? undefined} />
            {soul.notes && <InfoRow label="Notes" value={soul.notes} />}
          </SectionCard>
        </Stack>
      )}

      {tab === 1 && (
        <SectionCard title="Tâches de suivi" noPadding>
          {followupsLoading ? (
            <Box p={2}><TableSkeleton rows={5} columns={5} /></Box>
          ) : (followups ?? []).length === 0 ? (
            <EmptyState title="Aucune tâche" description="Pas de tâches de suivi pour cette âme." />
          ) : (
            <DataGrid
              rows={followups ?? []}
              columns={followupColumns}
              autoHeight
              pageSizeOptions={[10, 25]}
              initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
              disableRowSelectionOnClick
              sx={{ border: 0 }}
            />
          )}
        </SectionCard>
      )}

      {tab === 2 && (
        <SectionCard title="Historique présences" noPadding>
          {attendanceLoading ? (
            <Box p={2}><TableSkeleton rows={5} columns={4} /></Box>
          ) : (attendances ?? []).length === 0 ? (
            <EmptyState title="Aucune présence" description="Aucun enregistrement de présence." />
          ) : (
            <DataGrid
              rows={attendances ?? []}
              columns={attendanceColumns}
              autoHeight
              pageSizeOptions={[10, 25]}
              initialState={{ pagination: { paginationModel: { pageSize: 10 } } }}
              disableRowSelectionOnClick
              sx={{ border: 0 }}
            />
          )}
        </SectionCard>
      )}
    </>
  );
}
