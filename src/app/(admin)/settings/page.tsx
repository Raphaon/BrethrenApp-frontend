'use client';

import { useEffect } from 'react';
import {
  Box, Button, CircularProgress, Divider, Grid, Stack, TextField, Typography,
} from '@mui/material';
import { Save } from 'lucide-react';
import { useForm, Controller } from 'react-hook-form';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';

interface TenantSettings {
  name?: string;
  country?: string;
  currency?: string;
  language?: string;
  timezone?: string;
  contactEmail?: string;
  contactPhone?: string;
  website?: string;
  address?: string;
  description?: string;
}

function SettingsField({ label, control, name, multiline = false }: {
  label: string;
  control: any;
  name: string;
  multiline?: boolean;
}) {
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <TextField
          {...field}
          label={label}
          fullWidth
          size="small"
          multiline={multiline}
          minRows={multiline ? 3 : undefined}
        />
      )}
    />
  );
}

export default function SettingsPage() {
  const qc = useQueryClient();

  const { data: tenantData, isLoading } = useQuery({
    queryKey: ['tenant-me'],
    queryFn: () => api.get<{ data: any }>(E.tenants.me).then((r) => r.data.data),
  });

  const { data: settingsData } = useQuery({
    queryKey: ['tenant-settings'],
    queryFn: () => api.get<{ data: TenantSettings }>(E.tenants.settings).then((r) => r.data.data),
  });

  const { control, handleSubmit, reset, formState: { isSubmitting, isDirty } } = useForm<TenantSettings>({
    defaultValues: {
      name: '',
      country: '',
      currency: 'XAF',
      language: 'fr',
      timezone: 'Africa/Douala',
      contactEmail: '',
      contactPhone: '',
      website: '',
      address: '',
      description: '',
    },
  });

  useEffect(() => {
    if (tenantData) {
      reset({
        name: tenantData.name ?? '',
        country: tenantData.country ?? '',
        currency: tenantData.currency ?? 'XAF',
        language: tenantData.language ?? 'fr',
        timezone: tenantData.timezone ?? 'Africa/Douala',
        contactEmail: settingsData?.contactEmail ?? tenantData.email ?? '',
        contactPhone: settingsData?.contactPhone ?? '',
        website: settingsData?.website ?? '',
        address: settingsData?.address ?? '',
        description: settingsData?.description ?? '',
      });
    }
  }, [tenantData, settingsData, reset]);

  const saveMutation = useMutation({
    mutationFn: async (data: TenantSettings) => {
      const { name, country, currency, language, timezone, ...rest } = data;
      await Promise.all([
        api.patch(E.tenants.me, { name, country, currency, language, timezone }),
        api.patch(E.tenants.settings, rest),
      ]);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tenant-me'] });
      qc.invalidateQueries({ queryKey: ['tenant-settings'] });
    },
  });

  if (isLoading) {
    return <Box display="flex" justifyContent="center" py={6}><CircularProgress /></Box>;
  }

  return (
    <Box component="form" onSubmit={handleSubmit((d) => saveMutation.mutateAsync(d))}>
      <PageHeader
        title="Paramètres de l'organisation"
        subtitle="Mettez à jour les informations visibles par votre équipe."
        actions={
          <Button
            type="submit"
            variant="contained"
            startIcon={isSubmitting ? <CircularProgress size={16} /> : <Save size={16} />}
            disabled={isSubmitting || !isDirty}
          >
            Enregistrer
          </Button>
        }
      />

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <SectionCard title="Informations générales">
            <Stack spacing={2}>
              <SettingsField control={control} name="name" label="Nom de l'organisation" />
              <SettingsField control={control} name="description" label="Description" multiline />
              <SettingsField control={control} name="address" label="Adresse principale" />
              <SettingsField control={control} name="country" label="Pays" />
            </Stack>
          </SectionCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <SectionCard title="Contact">
            <Stack spacing={2}>
              <SettingsField control={control} name="contactEmail" label="Email de contact" />
              <SettingsField control={control} name="contactPhone" label="Téléphone" />
              <SettingsField control={control} name="website" label="Site web" />
            </Stack>
          </SectionCard>
        </Grid>

        <Grid item xs={12} md={6}>
          <SectionCard title="Régionalisation">
            <Stack spacing={2}>
              <SettingsField control={control} name="currency" label="Devise utilisée (ex. XAF, EUR, USD)" />
              <SettingsField control={control} name="language" label="Langue principale (ex. fr, en)" />
              <SettingsField control={control} name="timezone" label="Fuseau horaire (ex. Africa/Douala)" />
            </Stack>
          </SectionCard>
        </Grid>
      </Grid>
    </Box>
  );
}
