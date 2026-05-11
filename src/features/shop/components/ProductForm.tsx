'use client';

import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box } from '@mui/material';
import { RHFTextField } from '@/components/forms/RHFTextField';
import { RHFSelectField } from '@/components/forms/RHFSelectField';
import { FormActions } from '@/components/forms/FormActions';
import { useCreateProduct } from '../hooks/useCreateProduct';
import { useUpdateProduct } from '../hooks/useUpdateProduct';
import { Product, ProductType, ProductStatus, PRODUCT_TYPE_LABELS, PRODUCT_STATUS_LABELS } from '@/types/shop.types';

const schema = z.object({
  title: z.string().min(2, 'Titre requis'),
  author: z.string().optional(),
  publisher: z.string().optional(),
  type: z.enum(['BOOK', 'HYMNAL', 'AUDIO', 'RESOURCE'] as const),
  price: z.coerce.number().positive('Prix requis'),
  description: z.string().optional(),
  stock: z.coerce.number().int().min(0).default(0),
  status: z.enum(['AVAILABLE', 'OUT_OF_STOCK', 'DISCONTINUED'] as const).default('AVAILABLE'),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  product?: Product;
  onSuccess: () => void;
  onCancel: () => void;
}

export function ProductForm({ product, onSuccess, onCancel }: Props) {
  const isEdit = !!product;
  const create = useCreateProduct();
  const update = useUpdateProduct(product?.id ?? '');

  const methods = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: product
      ? {
          title: product.title,
          author: product.author ?? '',
          publisher: product.publisher ?? '',
          type: product.type,
          price: Number(product.price),
          description: product.description ?? '',
          stock: product.stock,
          status: product.status,
        }
      : { type: 'BOOK', status: 'AVAILABLE', stock: 0 },
  });

  const onSubmit = async (data: FormValues) => {
    if (isEdit) {
      await update.mutateAsync(data);
    } else {
      await create.mutateAsync({ ...data, currency: 'XAF' });
    }
    onSuccess();
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} noValidate>
        <Box display="flex" flexDirection="column" gap={2}>
          <RHFTextField name="title" label="Titre *" />
          <RHFSelectField
            name="type"
            label="Catégorie *"
            options={Object.entries(PRODUCT_TYPE_LABELS).map(([v, l]) => ({ value: v, label: l }))}
          />
          <RHFTextField name="author" label="Auteur / Artiste" />
          <RHFTextField name="publisher" label="Éditeur / Label" />
          <RHFTextField name="price" label="Prix (XAF) *" type="number" />
          <RHFTextField name="stock" label="Stock disponible" type="number" />
          <RHFSelectField
            name="status"
            label="Statut"
            options={Object.entries(PRODUCT_STATUS_LABELS).map(([v, l]) => ({ value: v, label: l }))}
          />
          <RHFTextField name="description" label="Description" multiline rows={3} />
        </Box>
        <FormActions
          onCancel={onCancel}
          submitLabel={isEdit ? 'Mettre à jour' : 'Créer le produit'}
          isLoading={create.isPending || update.isPending}
        />
      </form>
    </FormProvider>
  );
}
