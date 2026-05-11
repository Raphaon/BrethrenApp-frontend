'use client';

import { Box, Typography, Chip, List, ListItem, ListItemText, Divider } from '@mui/material';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Member, MemberMinistryEntry } from '@/types/member.types';

interface Props {
  member: Member;
}

export function MemberMinistriesTab({ member }: Props) {
  const ministries: MemberMinistryEntry[] = member.ministryMembers ?? [];
  const active = ministries.filter((entry) => entry.status === 'ACTIVE');
  const past = ministries.filter((entry) => entry.status === 'INACTIVE');

  if (!ministries.length) {
    return (
      <Typography variant="body2" color="text.secondary">
        Ce membre n&apos;appartient a aucun ministere.
      </Typography>
    );
  }

  return (
    <Box>
      {active.length > 0 && (
        <>
          <Typography variant="subtitle2" mb={1}>
            Ministeres actifs
          </Typography>
          <List disablePadding>
            {active.map((entry, index) => (
              <Box key={entry.id}>
                <ListItem sx={{ px: 0 }}>
                  <ListItemText
                    primary={
                      <Box display="flex" alignItems="center" gap={1}>
                        <Typography variant="body2" fontWeight={600}>
                          {entry.ministry?.name}
                        </Typography>
                        <Chip label={entry.role} size="small" color="primary" variant="outlined" />
                      </Box>
                    }
                    secondary={`Depuis le ${format(new Date(entry.joinedAt), 'dd MMMM yyyy', { locale: fr })}`}
                  />
                </ListItem>
                {index < active.length - 1 && <Divider />}
              </Box>
            ))}
          </List>
        </>
      )}

      {past.length > 0 && (
        <Box mt={2}>
          <Typography variant="subtitle2" color="text.secondary" mb={1}>
            Anciens ministeres
          </Typography>
          <List disablePadding>
            {past.map((entry, index) => (
              <Box key={entry.id}>
                <ListItem sx={{ px: 0, opacity: 0.6 }}>
                  <ListItemText
                    primary={
                      <Box display="flex" alignItems="center" gap={1}>
                        <Typography variant="body2">{entry.ministry?.name}</Typography>
                        <Chip label={entry.role} size="small" variant="outlined" />
                      </Box>
                    }
                    secondary={`${format(new Date(entry.joinedAt), 'dd/MM/yyyy', { locale: fr })} -> ${
                      entry.leftAt ? format(new Date(entry.leftAt), 'dd/MM/yyyy', { locale: fr }) : '—'
                    }`}
                  />
                </ListItem>
                {index < past.length - 1 && <Divider />}
              </Box>
            ))}
          </List>
        </Box>
      )}
    </Box>
  );
}
