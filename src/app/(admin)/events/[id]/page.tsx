'use client';

import { useParams } from 'next/navigation';
import { Box, Button, CircularProgress, Typography, Chip, Divider, Grid } from '@mui/material';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { ErrorState } from '@/components/ui/ErrorState';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { usePublishEvent } from '@/features/events/hooks/usePublishEvent';
import { EventRsvpPanel } from '@/features/events/components/EventRsvpPanel';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Send, MapPin, Calendar } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { Event } from '@/types/publication.types';
import { ApiResponse } from '@/types/api.types';

export default function EventDetailPage() {
  const { id = '' } = useParams<{ id: string }>() ?? {};
  const publish = usePublishEvent();

  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ['events', 'detail', id],
    queryFn: () => api.get<ApiResponse<Event>>(E.events.detail(id)).then((r) => r.data),
    enabled: !!id,
  });

  if (isLoading) return <Box display="flex" justifyContent="center" py={8}><CircularProgress /></Box>;
  if (isError || !data?.data) return <ErrorState onRetry={refetch} />;

  const event = data.data;

  return (
    <>
      <PageHeader
        title={event.title}
        subtitle="Événement"
        actions={
          <Box display="flex" gap={1} alignItems="center">
            <StatusBadge status={event.status} />
            {event.status === 'DRAFT' && (
              <PermissionGuard require="EVENTS_PUBLISH">
                <Button variant="contained" size="small" startIcon={<Send size={14} />} onClick={() => publish.mutate(id)}>Publier</Button>
              </PermissionGuard>
            )}
          </Box>
        }
      />
      <Grid container spacing={2}>
        <Grid item xs={12} md={7}>
          <SectionCard>
            <Box display="flex" alignItems="center" gap={1} mb={2} flexWrap="wrap">
              <Chip label={event.level} size="small" variant="outlined" />
              {event.isPublic && <Chip label="Public" size="small" color="success" />}
              {event.maxAttendees && <Chip label={`Max ${event.maxAttendees} participants`} size="small" />}
            </Box>
            <Box display="flex" gap={1} alignItems="center" mb={1}>
              <Calendar size={14} />
              <Typography variant="body2">
                {format(new Date(event.startDate), 'dd MMMM yyyy HH:mm', { locale: fr })}
                {event.endDate && ` → ${format(new Date(event.endDate), 'dd MMMM yyyy HH:mm', { locale: fr })}`}
              </Typography>
            </Box>
            {event.location && (
              <Box display="flex" gap={1} alignItems="center" mb={2}>
                <MapPin size={14} />
                <Typography variant="body2">{event.location}</Typography>
              </Box>
            )}
            {event.description && (
              <>
                <Divider sx={{ my: 2 }} />
                <Typography variant="body1" whiteSpace="pre-wrap">{event.description}</Typography>
              </>
            )}
          </SectionCard>
        </Grid>
        <Grid item xs={12} md={5}>
          <SectionCard title="Participants">
            <EventRsvpPanel
              eventId={id}
              isPublished={event.status === 'PUBLISHED'}
              maxAttendees={event.maxAttendees}
            />
          </SectionCard>
        </Grid>
      </Grid>
    </>
  );
}
