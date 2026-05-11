import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import { RejectTransferDto } from '@/types/transfer.types';
import E from '@/lib/api/endpoints';

export function useRejectTransfer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: RejectTransferDto }) => api.post(E.transfers.reject(id), dto),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['transfers'] }); enqueueSnackbar('Transfert rejeté', { variant: 'info' }); },
  });
}
