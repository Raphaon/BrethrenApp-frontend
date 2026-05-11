'use client';

import { Box, List, ListItem, ListItemText, ListItemIcon, Typography, Button, Chip, Divider } from '@mui/material';
import { Bell, CheckCheck } from 'lucide-react';
import { useNotifications } from '../hooks/useNotifications';
import { useMarkAsRead } from '../hooks/useMarkAsRead';
import { useMarkAllAsRead } from '../hooks/useMarkAllAsRead';
import { Notification } from '@/types/notification.types';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';

export function NotificationsList() {
  const { data, isLoading } = useNotifications({ limit: 50 });
  const markRead = useMarkAsRead();
  const markAll = useMarkAllAsRead();

  const notifications = (data?.data ?? []) as Notification[];
  const unread = notifications.filter((n) => n.status === 'UNREAD');

  if (isLoading) return <TableSkeleton rows={5} columns={2} />;
  if (!notifications.length) return <EmptyState title="Aucune notification" description="Vous êtes à jour !" />;

  return (
    <Box>
      {unread.length > 0 && (
        <Box display="flex" justifyContent="flex-end" mb={1}>
          <Button size="small" startIcon={<CheckCheck size={14} />} onClick={() => markAll.mutate()}>
            Tout marquer comme lu
          </Button>
        </Box>
      )}
      <List disablePadding>
        {notifications.map((notif, i) => (
          <Box key={notif.id}>
            <ListItem
              sx={{ px: 0, py: 1.5, bgcolor: notif.status === 'UNREAD' ? 'action.hover' : 'transparent', borderRadius: 1, cursor: 'pointer' }}
              onClick={() => notif.status === 'UNREAD' && markRead.mutate(notif.id)}
            >
              <ListItemIcon sx={{ minWidth: 40 }}>
                <Bell size={18} color={notif.status === 'UNREAD' ? '#3F51B5' : '#9e9e9e'} />
              </ListItemIcon>
              <ListItemText
                primary={
                  <Box display="flex" alignItems="center" gap={1}>
                    <Typography variant="subtitle2" noWrap>{notif.title}</Typography>
                    {notif.status === 'UNREAD' && <Chip label="Nouveau" size="small" color="primary" sx={{ height: 16, fontSize: 10 }} />}
                  </Box>
                }
                secondary={
                  <Box>
                    <Typography variant="body2" color="text.secondary">{notif.message}</Typography>
                    <Typography variant="caption" color="text.disabled">
                      {format(new Date(notif.createdAt), 'dd MMM yyyy HH:mm', { locale: fr })}
                    </Typography>
                  </Box>
                }
              />
            </ListItem>
            {i < notifications.length - 1 && <Divider />}
          </Box>
        ))}
      </List>
    </Box>
  );
}
