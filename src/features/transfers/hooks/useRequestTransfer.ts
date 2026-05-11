import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import { CreateTransferDto } from '@/types/transfer.types';
import E from '@/lib/api/endpoints';

export function useRequestTransfer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateTransferDto) => api.post(E.transfers.list, dto).then((r) => r.data),
    onSuccess: () => { void qc.invalidateQueries({ queryKey: ['transfers'] }); enqueueSnackbar('Transfert demandé', { variant: 'success' }); },
  });
}
