import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export function useApproveTransfer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.post(E.transfers.approve(id)),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['transfers'] });
      void qc.invalidateQueries({ queryKey: ['members'] });
      enqueueSnackbar('Transfert approuvé — le membre a été transféré et retiré automatiquement de ses ministères.', { variant: 'success' });
    },
  });
}
