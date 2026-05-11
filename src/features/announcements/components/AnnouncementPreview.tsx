'use client';

import { Box, Typography, Chip, Divider } from '@mui/material';
import { Announcement } from '@/types/publication.types';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

interface Props { announcement: Announcement }

export function AnnouncementPreview({ announcement }: Props) {
  return (
    <Box>
      <Box display="flex" alignItems="center" gap={1} mb={1}>
        <Chip label={announcement.level} size="small" variant="outlined" />
        <StatusBadge status={announcement.status} />
      </Box>
      <Typography variant="h5" fontWeight={700} mb={1}>{announcement.title}</Typography>
      <Typography variant="caption" color="text.secondary" display="block" mb={2}>
        Par {announcement.author?.firstName} {announcement.author?.lastName} · {format(new Date(announcement.createdAt), 'dd MMMM yyyy', { locale: fr })}
        {announcement.expiresAt && ` · Expire le ${format(new Date(announcement.expiresAt), 'dd/MM/yyyy', { locale: fr })}`}
      </Typography>
      <Divider sx={{ mb: 2 }} />
      <Typography variant="body1" whiteSpace="pre-wrap">{announcement.content}</Typography>
    </Box>
  );
}
