'use client';

import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Box } from '@mui/material';
import { RHFTextField } from '@/components/forms/RHFTextField';
import { RHFEntitySelect } from '@/components/forms/RHFEntitySelect';
import { FormActions } from '@/components/forms/FormActions';
import { useRegionsForSelect } from '@/hooks/select/useRegionsForSelect';
import { useDistrictsForSelect } from '@/hooks/select/useDistrictsForSelect';
import { useAssembliesForSelect } from '@/hooks/select/useAssembliesForSelect';
import { useWatch } from 'react-hook-form';
import { useCreateTerritoryAccount, useUpdateTerritoryAccount, TerritoryAccount } from '../hooks/useTerritoryAccounts';

const schema = z.object({
  accountName: z.string().min(2, 'Nom requis'),
  accountNumber: z.string().optional(),
  bankName: z.string().optional(),
  mobileMoneyNumber: z.string().optional(),
  currency: z.string().default('XAF'),
  regionId: z.string().uuid().optional().nullable(),
  districtId: z.string().uuid().optional().nullable(),
  assemblyId: z.string().uuid().optional().nullable(),
  notes: z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

function TerritorySelectors() {
  const regionId = useWatch({ name: 'regionId' });
  const districtId = useWatch({ name: 'districtId' });
  const { data: regions = [], isLoading: lr } = useRegionsForSelect();
  const { data: districts = [], isLoading: ld } = useDistrictsForSelect(regionId);
  const { data: assemblies = [], isLoading: la } = useAssembliesForSelect(districtId);

  return (
    <>
      <RHFEntitySelect name="regionId" label="Région (optionnel)" options={regions} loading={lr} clearable />
      <RHFEntitySelect name="districtId" label="District (optionnel)" options={districts} loading={ld} clearable disabled={!regionId} />
      <RHFEntitySelect name="assemblyId" label="Assemblée (optionnel)" options={assemblies} loading={la} clearable disabled={!districtId} />
    </>
  );
}

interface Props {
  account?: TerritoryAccount;
  onSuccess: () => void;
  onCancel: () => void;
}

export function TerritoryAccountForm({ account, onSuccess, onCancel }: Props) {
  const isEdit = !!account;
  const create = useCreateTerritoryAccount();
  const update = useUpdateTerritoryAccount(account?.id ?? '');

  const methods = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: account
      ? {
          accountName: account.accountName,
          accountNumber: account.accountNumber ?? '',
          bankName: account.bankName ?? '',
          mobileMoneyNumber: account.mobileMoneyNumber ?? '',
          currency: account.currency,
          regionId: account.regionId ?? null,
          districtId: account.districtId ?? null,
          assemblyId: account.assemblyId ?? null,
          notes: account.notes ?? '',
        }
      : { accountName: '', currency: 'XAF', regionId: null, districtId: null, assemblyId: null },
  });

  const onSubmit = async (data: FormValues) => {
    if (isEdit) await update.mutateAsync(data);
    else await create.mutateAsync(data);
    onSuccess();
  };

  return (
    <FormProvider {...methods}>
      <form onSubmit={methods.handleSubmit(onSubmit)} noValidate>
        <Box display="flex" flexDirection="column" gap={2}>
          <RHFTextField name="accountName" label="Nom du compte" />
          <RHFTextField name="accountNumber" label="Numéro de compte" />
          <RHFTextField name="bankName" label="Banque" />
          <RHFTextField name="mobileMoneyNumber" label="Numéro Mobile Money" />
          <RHFTextField name="currency" label="Devise" />
          <TerritorySelectors />
          <RHFTextField name="notes" label="Notes" multiline rows={2} />
        </Box>
        <FormActions onCancel={onCancel} submitLabel={isEdit ? 'Mettre à jour' : 'Créer'} isLoading={create.isPending || update.isPending} />
      </form>
    </FormProvider>
  );
}
