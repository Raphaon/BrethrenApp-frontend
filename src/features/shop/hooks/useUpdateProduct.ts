import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { UpdateProductDto } from '@/types/shop.types';

export function useUpdateProduct(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpdateProductDto) => api.patch(E.shop.product(id), dto).then((r) => r.data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['shop', 'products'] });
      void qc.invalidateQueries({ queryKey: ['shop', 'product', id] });
      enqueueSnackbar('Produit mis à jour', { variant: 'success' });
    },
  });
}
