import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export interface UpdatePreachingPointDto { name?: string; address?: string; phone?: string; leaderId?: string; status?: string; latitude?: number; longitude?: number }

export function useUpdatePreachingPoint(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpdatePreachingPointDto) => api.patch(E.preachingPoints.detail(id), dto).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['preachingPoints'] }); enqueueSnackbar('Point de prêche mis à jour', { variant: 'success' }); },
  });
}
