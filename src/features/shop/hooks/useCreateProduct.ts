import { useMutation, useQueryClient } from '@tanstack/react-query';
import { enqueueSnackbar } from 'notistack';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { CreateProductDto } from '@/types/shop.types';

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateProductDto) => api.post(E.shop.products, dto).then((r) => r.data),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: ['shop', 'products'] });
      enqueueSnackbar('Produit créé', { variant: 'success' });
    },
  });
}
