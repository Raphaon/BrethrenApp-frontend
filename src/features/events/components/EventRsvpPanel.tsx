'use client';

import {
  Box, Button, ButtonGroup, Typography, Chip, Avatar, List, ListItem,
  ListItemAvatar, ListItemText, Divider, CircularProgress,
} from '@mui/material';
import { Check, X, HelpCircle, Users } from 'lucide-react';
import { useMyRsvp, useEventAttendees, useRsvpMutation, useCancelRsvp, AttendeeStatus } from '../hooks/useEventRsvp';

const STATUS_LABELS: Record<AttendeeStatus, string> = {
  GOING: 'Je participe',
  NOT_GOING: 'Je ne participe pas',
  MAYBE: 'Peut-être',
};

const STATUS_COLORS: Record<AttendeeStatus, 'success' | 'error' | 'warning'> = {
  GOING: 'success',
  NOT_GOING: 'error',
  MAYBE: 'warning',
};

interface Props {
  eventId: string;
  isPublished: boolean;
  maxAttendees?: number | null;
}

export function EventRsvpPanel({ eventId, isPublished, maxAttendees }: Props) {
  const { data: myRsvp, isLoading: rsvpLoading } = useMyRsvp(eventId);
  const { data: attendeesData, isLoading: attendeesLoading } = useEventAttendees(eventId);
  const rsvp = useRsvpMutation(eventId);
  const cancel = useCancelRsvp(eventId);

  const attendees = attendeesData?.data ?? [];
  const goingCount = attendees.filter((a) => a.status === 'GOING').length;

  return (
    <Box>
      {isPublished && (
        <Box mb={3}>
          <Typography variant="subtitle2" gutterBottom>Votre réponse</Typography>
          {rsvpLoading ? (
            <CircularProgress size={20} />
          ) : myRsvp ? (
            <Box display="flex" gap={1} alignItems="center">
              <Chip
                label={STATUS_LABELS[myRsvp.status]}
                color={STATUS_COLORS[myRsvp.status]}
                size="small"
              />
              <Button size="small" color="inherit" onClick={() => cancel.mutate()} disabled={cancel.isPending}>
                Annuler
              </Button>
              <ButtonGroup size="small" variant="outlined" disabled={rsvp.isPending}>
                {(['GOING', 'NOT_GOING', 'MAYBE'] as AttendeeStatus[]).filter((s) => s !== myRsvp.status).map((s) => (
                  <Button key={s} onClick={() => rsvp.mutate(s)}>{STATUS_LABELS[s]}</Button>
                ))}
              </ButtonGroup>
            </Box>
          ) : (
            <ButtonGroup size="small" variant="contained" disabled={rsvp.isPending}>
              <Button startIcon={<Check size={14} />} color="success" onClick={() => rsvp.mutate('GOING')}>Participer</Button>
              <Button startIcon={<HelpCircle size={14} />} color="warning" onClick={() => rsvp.mutate('MAYBE')}>Peut-être</Button>
              <Button startIcon={<X size={14} />} color="error" onClick={() => rsvp.mutate('NOT_GOING')}>Décliner</Button>
            </ButtonGroup>
          )}
        </Box>
      )}

      <Box display="flex" alignItems="center" gap={1} mb={1}>
        <Users size={16} />
        <Typography variant="subtitle2">
          Participants · {goingCount}{maxAttendees ? ` / ${maxAttendees}` : ''}
        </Typography>
      </Box>

      {attendeesLoading ? (
        <CircularProgress size={20} />
      ) : attendees.length === 0 ? (
        <Typography variant="body2" color="text.secondary">Aucune réponse pour l&apos;instant.</Typography>
      ) : (
        <List dense disablePadding>
          {attendees.map((a, i) => (
            <Box key={a.id}>
              {i > 0 && <Divider component="li" />}
              <ListItem disablePadding sx={{ py: 0.5 }}>
                <ListItemAvatar sx={{ minWidth: 36 }}>
                  <Avatar src={a.user.avatar ?? undefined} sx={{ width: 28, height: 28, fontSize: 12 }}>
                    {a.user.firstName[0]}
                  </Avatar>
                </ListItemAvatar>
                <ListItemText
                  primary={`${a.user.firstName} ${a.user.lastName}`}
                  secondary={a.member?.matricule}
                  primaryTypographyProps={{ variant: 'body2' }}
                  secondaryTypographyProps={{ variant: 'caption' }}
                />
                <Chip label={STATUS_LABELS[a.status]} color={STATUS_COLORS[a.status]} size="small" />
              </ListItem>
            </Box>
          ))}
        </List>
      )}
    </Box>
  );
}
