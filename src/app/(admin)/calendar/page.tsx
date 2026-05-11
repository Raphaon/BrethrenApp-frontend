'use client';

import { useState } from 'react';
import { Box, Button, Chip, Stack } from '@mui/material';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { EventsCalendar } from '@/features/events/components/EventsCalendar';
import { EventForm } from '@/features/events/components/EventForm';
import { useEvents } from '@/features/events/hooks/useEvents';
import { useRouter } from 'next/navigation';
import { EventStatus } from '@/types/enums';

const STATUS_FILTERS = [
  { label: 'Tous', value: undefined },
  { label: 'Publiés', value: EventStatus.PUBLISHED },
  { label: 'Brouillons', value: EventStatus.DRAFT },
  { label: 'Terminés', value: EventStatus.COMPLETED },
];

export default function CalendarPage() {
  const router = useRouter();
  const [createOpen, setCreateOpen] = useState(false);
  const [defaultStartDate, setDefaultStartDate] = useState<string | undefined>();
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);

  const { data } = useEvents({ limit: 200, status: statusFilter });
  const events = data?.data ?? [];

  const openCreate = (dateStr?: string) => {
    if (dateStr) {
      const formatted = dateStr.length === 10 ? `${dateStr}T09:00` : dateStr.slice(0, 16);
      setDefaultStartDate(formatted);
    } else {
      setDefaultStartDate(undefined);
    }
    setCreateOpen(true);
  };

  return (
    <>
      <PageHeader
        title="Calendrier"
        subtitle={`${events.length} événement${events.length !== 1 ? 's' : ''}`}
        actions={
          <PermissionGuard require="EVENTS_WRITE">
            <Button variant="contained" startIcon={<Plus size={16} />} onClick={() => openCreate()}>
              Créer un événement
            </Button>
          </PermissionGuard>
        }
      />

      {/* Status filter chips */}
      <Stack direction="row" spacing={1} mb={2} flexWrap="wrap">
        {STATUS_FILTERS.map((f) => (
          <Chip
            key={f.label}
            label={f.label}
            size="small"
            color={statusFilter === f.value ? 'primary' : 'default'}
            variant={statusFilter === f.value ? 'filled' : 'outlined'}
            onClick={() => setStatusFilter(f.value)}
            clickable
          />
        ))}
      </Stack>

      <SectionCard title="" noPadding>
        <Box sx={{ p: 2 }}>
          <EventsCalendar
            events={events}
            onEventClick={(id) => router.push(`/events/${id}`)}
            onDateClick={(dateStr) => openCreate(dateStr)}
          />
        </Box>
      </SectionCard>

      <FormDrawer open={createOpen} onClose={() => setCreateOpen(false)} title="Créer un événement">
        <EventForm
          key={defaultStartDate ?? 'new'}
          defaultStartDate={defaultStartDate}
          onSuccess={() => setCreateOpen(false)}
          onCancel={() => setCreateOpen(false)}
        />
      </FormDrawer>
    </>
  );
}
