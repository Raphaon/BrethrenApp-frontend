'use client';

import { Box, Typography, Chip, List, ListItem, ListItemText, Divider } from '@mui/material';
import { useMemberHistory } from '../hooks/useMemberHistory';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { EmptyState } from '@/components/ui/EmptyState';
import { Transfer } from '@/types/transfer.types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Props { memberId: string }

export function MemberTransfersTab({ memberId }: Props) {
  const { data } = useMemberHistory(memberId);
  const transfers = (data?.transfers ?? []) as Transfer[];

  if (!transfers.length) return <EmptyState title="Aucun transfert" description="Ce membre n'a jamais été transféré." />;

  return (
    <Box>
      <List disablePadding>
        {transfers.map((t, i) => (
          <Box key={t.id}>
            <ListItem sx={{ px: 0, py: 1.5 }}>
              <ListItemText
                primary={
                  <Box display="flex" alignItems="center" gap={1} flexWrap="wrap">
                    <Typography variant="body2" fontWeight={600}>
                      {t.fromAssembly?.name} → {t.toAssembly?.name}
                    </Typography>
                    <StatusBadge status={t.status} />
                  </Box>
                }
                secondary={
                  <Box>
                    <Typography variant="caption" color="text.secondary">Motif : {t.reason}</Typography><br />
                    <Typography variant="caption" color="text.disabled">
                      {format(new Date(t.createdAt), 'dd MMMM yyyy', { locale: fr })}
                    </Typography>
                    {t.rejectionReason && (
                      <Chip label={`Rejet : ${t.rejectionReason}`} size="small" color="error" variant="outlined" sx={{ mt: 0.5, display: 'block', width: 'fit-content' }} />
                    )}
                  </Box>
                }
              />
            </ListItem>
            {i < transfers.length - 1 && <Divider />}
          </Box>
        ))}
      </List>
    </Box>
  );
}
