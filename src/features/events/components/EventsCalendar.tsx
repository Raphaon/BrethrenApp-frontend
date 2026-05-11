'use client';

import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { EventClickArg } from '@fullcalendar/core';
import { DateClickArg } from '@fullcalendar/interaction';
import frLocale from '@fullcalendar/core/locales/fr';
import { Event } from '@/types/publication.types';

const STATUS_COLORS: Record<string, string> = {
  DRAFT: '#9E9E9E',
  PUBLISHED: '#3F51B5',
  CANCELLED: '#C62828',
  COMPLETED: '#2E7D32',
};

interface Props {
  events: Event[];
  onEventClick?: (id: string) => void;
  onDateClick?: (dateStr: string) => void;
}

export function EventsCalendar({ events, onEventClick, onDateClick }: Props) {
  const calendarEvents = events.map((e) => ({
    id: e.id,
    title: e.title,
    start: e.startDate,
    end: e.endDate ?? undefined,
    backgroundColor: STATUS_COLORS[e.status] ?? '#3F51B5',
    borderColor: STATUS_COLORS[e.status] ?? '#3F51B5',
    classNames: e.status === 'CANCELLED' ? ['fc-event-cancelled'] : [],
  }));

  return (
    <FullCalendar
      plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
      initialView="dayGridMonth"
      locale={frLocale}
      events={calendarEvents}
      eventClick={(info: EventClickArg) => onEventClick?.(info.event.id)}
      dateClick={(info: DateClickArg) => onDateClick?.(info.dateStr)}
      selectable
      headerToolbar={{
        left: 'prev,next today',
        center: 'title',
        right: 'dayGridMonth,timeGridWeek,timeGridDay',
      }}
      height="auto"
      eventDisplay="block"
      nowIndicator
    />
  );
}
