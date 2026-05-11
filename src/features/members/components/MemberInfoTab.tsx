'use client';

import { Box, Grid, Typography, Divider, Chip } from '@mui/material';
import { Member } from '@/types/member.types';
import { CopyableText } from '@/components/ui/CopyableText';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Props { member: Member }

function Field({ label, value }: { label: string; value?: string | null }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 1, fontSize: 10 }}>
        {label}
      </Typography>
      <Typography variant="body2">{value ?? '—'}</Typography>
    </Box>
  );
}

function formatDate(d?: string | null) {
  return d ? format(new Date(d), 'dd MMMM yyyy', { locale: fr }) : undefined;
}

export function MemberInfoTab({ member }: Props) {
  return (
    <Box>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Typography variant="subtitle2" sx={{ textTransform: 'uppercase', letterSpacing: 1, fontSize: 11 }} mb={1}>
            Identité
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={6} sm={3}>
              <Typography variant="caption" color="text.secondary" sx={{ textTransform: 'uppercase', letterSpacing: 1, fontSize: 10 }}>Matricule</Typography>
              <CopyableText text={member.matricule} />
            </Grid>
            <Grid item xs={6} sm={3}><Field label="Prénom" value={member.firstName} /></Grid>
            <Grid item xs={6} sm={3}><Field label="Nom" value={member.lastName} /></Grid>
            <Grid item xs={6} sm={3}><Field label="Genre" value={member.gender === 'MALE' ? 'Homme' : 'Femme'} /></Grid>
            <Grid item xs={6} sm={3}><Field label="Date de naissance" value={formatDate(member.birthDate)} /></Grid>
            <Grid item xs={6} sm={3}><Field label="Lieu de naissance" value={member.birthPlace} /></Grid>
            <Grid item xs={6} sm={3}><Field label="Situation matrimoniale" value={member.maritalStatus} /></Grid>
            <Grid item xs={6} sm={3}><Field label="Profession" value={member.profession} /></Grid>
          </Grid>
        </Grid>

        <Grid item xs={12}><Divider /></Grid>

        <Grid item xs={12}>
          <Typography variant="subtitle2" sx={{ textTransform: 'uppercase', letterSpacing: 1, fontSize: 11 }} mb={1}>
            Contact
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={6} sm={4}><Field label="Téléphone" value={member.phone} /></Grid>
            <Grid item xs={6} sm={4}><Field label="Email" value={member.email} /></Grid>
            <Grid item xs={12} sm={4}><Field label="Adresse" value={member.address} /></Grid>
            <Grid item xs={12} sm={4}><Field label="Contact urgence" value={member.emergencyContact} /></Grid>
          </Grid>
        </Grid>

        <Grid item xs={12}><Divider /></Grid>

        <Grid item xs={12}>
          <Typography variant="subtitle2" sx={{ textTransform: 'uppercase', letterSpacing: 1, fontSize: 11 }} mb={1}>
            Vie spirituelle
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={6} sm={3}><Field label="Salut" value={formatDate(member.salvationDate)} /></Grid>
            <Grid item xs={6} sm={3}><Field label="Baptême" value={formatDate(member.baptismDate)} /></Grid>
            <Grid item xs={6} sm={3}><Field label="Membre depuis" value={formatDate(member.memberSince)} /></Grid>
          </Grid>
        </Grid>

        <Grid item xs={12}><Divider /></Grid>

        <Grid item xs={12}>
          <Typography variant="subtitle2" sx={{ textTransform: 'uppercase', letterSpacing: 1, fontSize: 11 }} mb={1}>
            Assemblée
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={6} sm={3}><Field label="Assemblée" value={member.assembly?.name} /></Grid>
            <Grid item xs={6} sm={3}><Field label="District" value={member.assembly?.district?.name} /></Grid>
            <Grid item xs={6} sm={3}><Field label="Région" value={member.assembly?.district?.region?.name} /></Grid>
            <Grid item xs={6} sm={3}><Field label="Point de prêche" value={member.preachingPoint?.name} /></Grid>
          </Grid>
        </Grid>

        {member.notes && (
          <>
            <Grid item xs={12}><Divider /></Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle2" sx={{ textTransform: 'uppercase', letterSpacing: 1, fontSize: 11 }} mb={1}>Notes</Typography>
              <Typography variant="body2" whiteSpace="pre-wrap">{member.notes}</Typography>
            </Grid>
          </>
        )}

        {member.user && (
          <>
            <Grid item xs={12}><Divider /></Grid>
            <Grid item xs={12}>
              <Typography variant="subtitle2" sx={{ textTransform: 'uppercase', letterSpacing: 1, fontSize: 11 }} mb={1}>Compte utilisateur</Typography>
              <Box display="flex" alignItems="center" gap={1}>
                <Typography variant="body2">{member.user.email}</Typography>
                <Chip label={member.user.status} size="small" />
              </Box>
            </Grid>
          </>
        )}
      </Grid>
    </Box>
  );
}
