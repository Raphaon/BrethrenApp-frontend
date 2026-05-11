'use client';

import { useState } from 'react';
import { Box, List, ListItem, ListItemText, IconButton, Button, Typography, Chip } from '@mui/material';
import { Check, CheckCheck } from 'lucide-react';
import { useNotifications } from '@/features/notifications/hooks/useNotifications';
import { useMarkAsRead } from '@/features/notifications/hooks/useMarkAsRead';
import { useMarkAllAsRead } from '@/features/notifications/hooks/useMarkAllAsRead';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { NOTIFICATION_STATUS_LABELS } from '@/lib/labels';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function NotificationsPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const { data, isLoading } = useNotifications({ status: statusFilter || undefined });
  const markRead = useMarkAsRead();
  const markAll = useMarkAllAsRead();

  return (
    <>
      <PageHeader title="Notifications" subtitle="Vos notifications récentes"
        actions={<Button startIcon={<CheckCheck size={16} />} onClick={() => markAll.mutate()} variant="outlined">Tout marquer lu</Button>}
      />
      <SectionCard title="Notifications" action={
        <Box display="flex" gap={1}>
          {(['', 'UNREAD', 'READ'] as const).map((s) => (
            <Chip key={s} label={s ? (NOTIFICATION_STATUS_LABELS[s] ?? s) : 'Tout'} size="small" variant={statusFilter === s ? 'filled' : 'outlined'} color={statusFilter === s ? 'primary' : 'default'} onClick={() => setStatusFilter(s)} sx={{ cursor: 'pointer' }} />
          ))}
        </Box>
      }>
        {isLoading ? <TableSkeleton rows={5} columns={1} /> : !data?.data.length ? <EmptyState title="Aucune notification" /> : (
          <List disablePadding>
            {data.data.map((notif) => (
              <ListItem
                key={notif.id}
                divider
                sx={{ bgcolor: notif.status === 'UNREAD' ? 'primary.50' : 'transparent', opacity: notif.status === 'READ' ? 0.7 : 1 }}
                secondaryAction={
                  notif.status === 'UNREAD' && (
                    <IconButton size="small" onClick={() => markRead.mutate(notif.id)}><Check size={16} /></IconButton>
                  )
                }
              >
                <ListItemText
                  primary={<Typography variant="body2" fontWeight={notif.status === 'UNREAD' ? 700 : 400}>{notif.title}</Typography>}
                  secondaryTypographyProps={{ component: 'span' }}
                  secondary={
                    <Box component="span" sx={{ display: 'flex', flexDirection: 'column' }}>
                      <Typography component="span" variant="caption" display="block">{notif.message}</Typography>
                      <Typography component="span" variant="caption" color="text.disabled">{format(new Date(notif.createdAt), 'dd MMM yyyy HH:mm', { locale: fr })}</Typography>
                    </Box>
                  }
                />
              </ListItem>
            ))}
          </List>
        )}
      </SectionCard>
    </>
  );
}
