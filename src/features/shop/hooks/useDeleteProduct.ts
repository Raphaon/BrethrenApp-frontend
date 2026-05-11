import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(E.shop.product(id)).then((r) => r.data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['shop', 'products'] });
      enqueueSnackbar('Produit supprimé', { variant: 'success' });
    },
  });
}
