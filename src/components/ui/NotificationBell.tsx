'use client';

import { IconButton, Badge, Tooltip } from '@mui/material';
import { Bell } from 'lucide-react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/api/queryKeys';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { ApiResponse } from '@/types/api.types';

export function NotificationBell() {
  const { data } = useQuery({
    queryKey: queryKeys.notifications.unreadCount,
    queryFn: () =>
      api.get<ApiResponse<{ count: number }>>(E.notifications.unreadCount).then((r) => r.data.data.count),
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
  });

  return (
    <Tooltip title="Notifications">
      <IconButton component={Link} href="/notifications" size="small">
        <Badge badgeContent={data ?? 0} color="error" max={99}>
          <Bell size={20} />
        </Badge>
      </IconButton>
    </Tooltip>
  );
}
