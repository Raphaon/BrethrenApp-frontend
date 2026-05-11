import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export function useRemoveMinistryMember(ministryId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (memberId: string) => api.delete(E.ministries.removeMember(ministryId, memberId)).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['ministries'] }); enqueueSnackbar('Membre retiré', { variant: 'success' }); },
  });
}
