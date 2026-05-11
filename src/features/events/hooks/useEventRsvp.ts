import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { ApiResponse, ApiPaginatedResponse } from '@/types/api.types';

export type AttendeeStatus = 'GOING' | 'NOT_GOING' | 'MAYBE';

export interface EventAttendee {
  id: string;
  eventId: string;
  userId: string;
  memberId?: string | null;
  status: AttendeeStatus;
  registeredAt: string;
  user: { id: string; firstName: string; lastName: string; avatar?: string | null };
  member?: { id: string; firstName: string; lastName: string; matricule: string } | null;
}

export function useMyRsvp(eventId: string) {
  return useQuery({
    queryKey: ['events', eventId, 'rsvp', 'me'],
    queryFn: () => api.get<ApiResponse<EventAttendee | null>>(E.events.myRsvp(eventId)).then((r) => r.data.data),
    enabled: !!eventId,
    staleTime: 30_000,
  });
}

export function useEventAttendees(eventId: string) {
  return useQuery({
    queryKey: ['events', eventId, 'attendees'],
    queryFn: () => api.get<ApiPaginatedResponse<EventAttendee>>(E.events.attendees(eventId), { params: { limit: 200 } }).then((r) => r.data),
    enabled: !!eventId,
    staleTime: 30_000,
  });
}

export function useRsvpMutation(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (status: AttendeeStatus) => api.post(E.events.rsvp(eventId), { status }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['events', eventId, 'rsvp', 'me'] });
      qc.invalidateQueries({ queryKey: ['events', eventId, 'attendees'] });
    },
  });
}

export function useCancelRsvp(eventId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.delete(E.events.rsvp(eventId)),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['events', eventId, 'rsvp', 'me'] });
      qc.invalidateQueries({ queryKey: ['events', eventId, 'attendees'] });
    },
  });
}
