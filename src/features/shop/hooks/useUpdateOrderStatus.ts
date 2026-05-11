import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { ShopOrderStatus, ORDER_STATUS_LABELS } from '@/types/shop.types';

export function useUpdateOrderStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: ShopOrderStatus }) =>
      api.patch(E.shop.orderStatus(id), { status }).then((r) => r.data),
    onSuccess: (_data, { status }) => {
      void qc.invalidateQueries({ queryKey: ['shop', 'orders'] });
      enqueueSnackbar(`Commande : ${ORDER_STATUS_LABELS[status]}`, { variant: 'success' });
    },
  });
}
