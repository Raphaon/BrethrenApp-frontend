'use client';

import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Box, Button, MenuItem, Stack, TextField, Typography, Divider, Alert,
} from '@mui/material';
import { useMutation, useQueryClient, useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import type { PublicCampaign, CampaignType, CampaignScopeType } from '@/types/portal.types';

const schema = z.object({
  title:       z.string().min(2, 'Titre requis').max(120),
  description: z.string().max(500).optional(),
  type:        z.string().min(1, 'Type requis'),
  scopeType:   z.string().default('ASSEMBLY'),
  scopeId:     z.string().optional(),
  startsAt:    z.string().optional(),
  endsAt:      z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

const CAMPAIGN_TYPES: { value: CampaignType; label: string }[] = [
  { value: 'DONATION',             label: 'Don / Offrande' },
  { value: 'VISITOR_REGISTRATION', label: 'Nouveau visiteur' },
  { value: 'PRAYER_REQUEST',       label: 'Demande de prière' },
  { value: 'EVENT_REGISTRATION',   label: 'Inscription à un événement' },
  { value: 'VOLUNTEER_SIGNUP',     label: 'Bénévolat / Service' },
  { value: 'MINISTRY_JOIN',        label: 'Rejoindre un ministère' },
  { value: 'CONTACT_REQUEST',      label: 'Prise de contact' },
  { value: 'CHECKIN',              label: 'Check-in / Présence' },
  { value: 'CUSTOM',               label: 'Formulaire personnalisé' },
];

const SCOPE_TYPES: { value: CampaignScopeType; label: string }[] = [
  { value: 'TENANT',   label: 'Toute l\'organisation' },
  { value: 'REGION',   label: 'Région' },
  { value: 'DISTRICT', label: 'District' },
  { value: 'ASSEMBLY', label: 'Assemblée' },
  { value: 'EVENT',    label: 'Événement' },
  { value: 'MINISTRY', label: 'Ministère' },
];

interface CampaignFormProps {
  campaign?: PublicCampaign;
  onSuccess: () => void;
}

export function CampaignForm({ campaign, onSuccess }: CampaignFormProps) {
  const qc = useQueryClient();
  const isEdit = !!campaign;

  const { data: assemblies } = useQuery({
    queryKey: queryKeys.assemblies.list(),
    queryFn: () => api.get<{ data: Array<{ id: string; name: string }> }>(E.assemblies.list).then(r => r.data.data),
  });

  const { register, handleSubmit, control, watch, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      title:       campaign?.title ?? '',
      description: campaign?.description ?? '',
      type:        campaign?.type ?? '',
      scopeType:   campaign?.scopeType ?? 'ASSEMBLY',
      scopeId:     campaign?.scopeId ?? '',
      startsAt:    campaign?.startsAt ? campaign.startsAt.slice(0, 16) : '',
      endsAt:      campaign?.endsAt   ? campaign.endsAt.slice(0, 16)   : '',
    },
  });

  const scopeType = watch('scopeType');

  const mutation = useMutation({
    mutationFn: (values: FormValues) => {
      const payload = {
        ...values,
        scopeId:  values.scopeId || undefined,
        startsAt: values.startsAt || undefined,
        endsAt:   values.endsAt   || undefined,
      };
      return isEdit
        ? api.patch(E.publicCampaigns.update(campaign!.id), payload)
        : api.post(E.publicCampaigns.create, payload);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.publicCampaigns.list() });
      qc.invalidateQueries({ queryKey: queryKeys.publicCampaigns.overview });
      if (isEdit) qc.invalidateQueries({ queryKey: queryKeys.publicCampaigns.detail(campaign!.id) });
      onSuccess();
    },
  });

  return (
    <Box component="form" onSubmit={handleSubmit(v => mutation.mutate(v))}>
      <Stack spacing={2.5}>
        {mutation.isError && (
          <Alert severity="error">
            {(mutation.error as { response?: { data?: { message?: string } } })?.response?.data?.message ?? 'Une erreur est survenue'}
          </Alert>
        )}

        <TextField
          label="Titre de la campagne"
          required
          fullWidth
          {...register('title')}
          error={!!errors.title}
          helperText={errors.title?.message}
        />

        <TextField
          label="Description (optionnelle)"
          fullWidth
          multiline
          rows={2}
          {...register('description')}
          error={!!errors.description}
          helperText={errors.description?.message}
        />

        <Controller
          name="type"
          control={control}
          render={({ field }) => (
            <TextField
              select label="Type de campagne" required fullWidth {...field}
              error={!!errors.type} helperText={errors.type?.message}
            >
              {CAMPAIGN_TYPES.map(t => <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>)}
            </TextField>
          )}
        />

        <Controller
          name="scopeType"
          control={control}
          render={({ field }) => (
            <TextField select label="Périmètre" fullWidth {...field}>
              {SCOPE_TYPES.map(s => <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>)}
            </TextField>
          )}
        />

        {scopeType === 'ASSEMBLY' && (
          <Controller
            name="scopeId"
            control={control}
            render={({ field }) => (
              <TextField select label="Assemblée cible" fullWidth {...field}>
                <MenuItem value=""><em>Toutes les assemblées</em></MenuItem>
                {(assemblies ?? []).map(a => <MenuItem key={a.id} value={a.id}>{a.name}</MenuItem>)}
              </TextField>
            )}
          />
        )}

        <Divider />
        <Typography variant="subtitle2" color="text.secondary">Période (optionnel)</Typography>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
          <TextField
            label="Début"
            type="datetime-local"
            fullWidth
            InputLabelProps={{ shrink: true }}
            {...register('startsAt')}
          />
          <TextField
            label="Fin"
            type="datetime-local"
            fullWidth
            InputLabelProps={{ shrink: true }}
            {...register('endsAt')}
          />
        </Stack>

        <Button
          type="submit"
          variant="contained"
          fullWidth
          size="large"
          disabled={isSubmitting || mutation.isPending}
        >
          {isEdit ? 'Mettre à jour' : 'Créer la campagne'}
        </Button>
      </Stack>
    </Box>
  );
}
