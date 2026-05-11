'use client';

import { useState } from 'react';
import {
  Box, Button, Chip, CircularProgress, FormControl, Grid, InputLabel,
  MenuItem, Select, Stack, TextField, Typography,
} from '@mui/material';
import { CheckCircle, Users, XCircle } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';

interface AttendanceSummary {
  total: number;
  present: number;
  absent: number;
  attendanceRate: number;
  sessions: { date: string; count: number }[];
}

interface Member { id: string; firstName: string; lastName: string; matricule: string; }
interface AttendanceRecord { memberId: string; isPresent: boolean; }

export default function AttendancePage() {
  const [entityType, setEntityType] = useState('EVENT');
  const [entityId, setEntityId] = useState('');
  const [sessionDate, setSessionDate] = useState(new Date().toISOString().split('T')[0]);
  const [records, setRecords] = useState<AttendanceRecord[]>([]);
  const qc = useQueryClient();

  const { data: summary, isLoading: summaryLoading } = useQuery({
    queryKey: ['attendance-summary', entityType, entityId],
    queryFn: () =>
      api.get<{ data: AttendanceSummary }>(E.attendance.summary, { params: { entityType, entityId } })
        .then((r) => r.data.data),
    enabled: !!entityId,
  });

  // Bug fix: for GROUP attendance, fetch members via the group's own members endpoint,
  // not by assemblyId (which would load all assembly members instead of the group's members).
  const { data: membersData } = useQuery({
    queryKey: ['members-for-attendance', entityId],
    queryFn: () =>
      api.get<{ data: Member[] }>(E.groups.members(entityId), { params: { limit: 200 } })
        .then((r) => r.data.data ?? []),
    enabled: !!entityId && entityType === 'GROUP',
  });

  const members = membersData ?? [];

  const togglePresence = (memberId: string) => {
    setRecords((prev) => {
      const existing = prev.find((r) => r.memberId === memberId);
      if (existing) return prev.map((r) => r.memberId === memberId ? { ...r, isPresent: !r.isPresent } : r);
      return [...prev, { memberId, isPresent: true }];
    });
  };

  const saveMutation = useMutation({
    mutationFn: () =>
      api.post(E.attendance.record, {
        entityType,
        entityId,
        sessionDate,
        records: members.map((m) => ({
          memberId: m.id,
          isPresent: records.find((r) => r.memberId === m.id)?.isPresent ?? false,
        })),
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['attendance-summary'] }),
  });

  const getStatus = (memberId: string) => records.find((r) => r.memberId === memberId)?.isPresent ?? false;

  return (
    <Box>
      <PageHeader title="Présences" subtitle="Enregistrez et consultez les présences par événement, groupe ou programme" />

      <Grid container spacing={3}>
        {/* Filtres */}
        <Grid item xs={12} md={4}>
          <SectionCard title="Sélectionner la session">
            <Stack spacing={2}>
              <FormControl size="small" fullWidth>
                <InputLabel>Type</InputLabel>
                <Select value={entityType} onChange={(e) => setEntityType(e.target.value)} label="Type">
                  <MenuItem value="EVENT">Événement</MenuItem>
                  <MenuItem value="GROUP">Groupe</MenuItem>
                  <MenuItem value="PROGRAM">Programme</MenuItem>
                </Select>
              </FormControl>
              <TextField
                size="small" fullWidth
                label={entityType === 'GROUP' ? 'ID du groupe' : entityType === 'EVENT' ? "ID de l'événement" : 'ID du programme'}
                value={entityId}
                onChange={(e) => { setEntityId(e.target.value); setRecords([]); }}
                placeholder="Copier l'ID depuis la page du groupe / événement / programme"
                helperText="Vous trouverez l'ID dans l'URL de la page correspondante."
              />
              <TextField size="small" fullWidth label="Date de la session" type="date" value={sessionDate} onChange={(e) => setSessionDate(e.target.value)} InputLabelProps={{ shrink: true }} />
            </Stack>
          </SectionCard>

          {/* Résumé */}
          {summary && (
            <Box mt={2}><SectionCard title="Résumé d'assiduité">
              <Stack spacing={1}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="body2">Taux de présence</Typography>
                  <Chip label={`${summary.attendanceRate} %`} color={summary.attendanceRate >= 70 ? 'success' : 'warning'} size="small" />
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="body2" color="success.main">Présents</Typography>
                  <Typography variant="body2" fontWeight={700}>{summary.present}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="body2" color="error.main">Absents</Typography>
                  <Typography variant="body2" fontWeight={700}>{summary.absent}</Typography>
                </Stack>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="body2">Total sessions</Typography>
                  <Typography variant="body2">{summary.sessions.length}</Typography>
                </Stack>
              </Stack>
            </SectionCard></Box>
          )}
        </Grid>

        {/* Liste membres */}
        <Grid item xs={12} md={8}>
          {entityType === 'GROUP' && entityId && (
            <SectionCard title={`${members.length} membres — Marquer les présences`}>
              {summaryLoading ? (
                <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>
              ) : (
                <>
                  <Stack spacing={1} mb={2} maxHeight={420} overflow="auto">
                    {members.map((m) => {
                      const present = getStatus(m.id);
                      return (
                        <Stack
                          key={m.id}
                          direction="row" alignItems="center" justifyContent="space-between"
                          sx={{
                            p: 1.5, borderRadius: 2, cursor: 'pointer',
                            bgcolor: present ? 'success.light' : 'background.paper',
                            border: '1px solid', borderColor: present ? 'success.main' : 'divider',
                            '&:hover': { borderColor: 'primary.main' },
                          }}
                          onClick={() => togglePresence(m.id)}
                        >
                          <Stack direction="row" alignItems="center" gap={1.5}>
                            {present
                              ? <CheckCircle size={18} color="green" />
                              : <XCircle size={18} color="#ccc" />}
                            <Box>
                              <Typography variant="body2" fontWeight={600}>{m.firstName} {m.lastName}</Typography>
                              <Typography variant="caption" color="text.secondary">{m.matricule}</Typography>
                            </Box>
                          </Stack>
                          <Chip label={present ? 'Présent' : 'Absent'} size="small" color={present ? 'success' : 'default'} />
                        </Stack>
                      );
                    })}
                    {members.length === 0 && (
                      <Box textAlign="center" py={4}>
                        <Users size={36} color="#ccc" />
                        <Typography color="text.secondary" mt={1}>Aucun membre trouvé</Typography>
                      </Box>
                    )}
                  </Stack>

                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="caption" color="text.secondary">
                      {records.filter((r) => r.isPresent).length} / {members.length} présents
                    </Typography>
                    <Button
                      variant="contained"
                      disabled={saveMutation.isPending || members.length === 0}
                      onClick={() => saveMutation.mutate()}
                      startIcon={saveMutation.isPending ? <CircularProgress size={14} /> : undefined}
                    >
                      Enregistrer les présences
                    </Button>
                  </Stack>

                  {saveMutation.isSuccess && (
                    <Typography color="success.main" mt={1} variant="body2">✓ Présences enregistrées</Typography>
                  )}
                </>
              )}
            </SectionCard>
          )}

          {entityType !== 'GROUP' && entityId && (
            <SectionCard title="Saisie manuelle non disponible ici">
              <Typography color="text.secondary">
                La saisie de présence individuelle n&apos;est disponible que pour les groupes (vous pouvez voir les RSVP dans le module Événements pour les autres types).
              </Typography>
            </SectionCard>
          )}
        </Grid>
      </Grid>
    </Box>
  );
}
