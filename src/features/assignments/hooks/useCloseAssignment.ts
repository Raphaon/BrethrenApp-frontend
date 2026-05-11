import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export function useCloseAssignment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, endDate }: { id: string; endDate?: string }) =>
      api.post(E.assignments.close(id), { endDate }).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['assignments'] }); enqueueSnackbar('Affectation clôturée', { variant: 'success' }); },
  });
}
