'use client';

import {
  Alert,
  Box,
  Chip,
  LinearProgress,
  Paper,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material';
import { Building2, Church, Crown, ShieldCheck, Users } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { KpiCard } from '@/components/ui/KpiCard';
import { useCurrentTenant } from '@/features/tenants/hooks/useCurrentTenant';
import { useTenantUsage } from '@/features/tenants/hooks/useTenantUsage';
import { useBillingPlans } from '@/features/tenants/hooks/useBillingPlans';

function formatLimit(value: number | null | undefined) {
  if (value === null || value === undefined) return 'Illimité';
  return value.toLocaleString('fr-FR');
}

function usagePercent(current: number, limit: number | null | undefined) {
  if (!limit) return 0;
  return Math.min(100, Math.round((current / limit) * 100));
}

export default function TenantPage() {
  const tenantQuery = useCurrentTenant();
  const usageQuery = useTenantUsage();
  const plansQuery = useBillingPlans();

  const tenant = tenantQuery.data;
  const usage = usageQuery.data;
  const activePlan = usage?.plan ?? tenant?.subscription?.plan;

  return (
    <Box>
      <PageHeader
        title="Espace de travail"
        subtitle="Retrouvez les informations principales de votre organisation et l’utilisation de votre formule."
      />

      {(tenantQuery.isError || usageQuery.isError) && (
        <Alert severity="error" sx={{ mb: 3 }}>
          Impossible de charger les informations de l’organisation.
        </Alert>
      )}

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', lg: '1.3fr 0.7fr' }, gap: 3 }}>
        <SectionCard title="Votre organisation" subtitle="Informations principales">
          {tenantQuery.isLoading ? (
            <Stack spacing={1.5}>
              <Skeleton width="70%" />
              <Skeleton width="45%" />
              <Skeleton width="55%" />
            </Stack>
          ) : (
            <Stack spacing={2}>
              <Box display="flex" alignItems="center" gap={1.5} flexWrap="wrap">
                <Building2 size={22} />
                <Typography variant="h6" fontWeight={700}>
                  {tenant?.name}
                </Typography>
                <Chip size="small" color={tenant?.status === 'ACTIVE' ? 'success' : 'warning'} label={tenant?.status ?? 'INCONNU'} />
              </Box>
              <Typography variant="body2" color="text.secondary">
                Pays : {tenant?.country ?? 'Non renseigné'} · Devise : {tenant?.currency}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Langue : {tenant?.language} · Fuseau horaire : {tenant?.timezone}
              </Typography>
            </Stack>
          )}
        </SectionCard>

        <SectionCard title="Abonnement" subtitle="Formule actuelle">
          {usageQuery.isLoading ? (
            <Skeleton height={96} />
          ) : (
            <Stack spacing={1.5}>
              <Box display="flex" alignItems="center" gap={1.5}>
                <Crown size={22} />
                <Box>
                  <Typography variant="h6" fontWeight={700}>
                    {activePlan?.name ?? 'Aucune formule active'}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Votre formule détermine les capacités disponibles dans l’application.
                  </Typography>
                </Box>
              </Box>
              <Typography variant="body2" color="text.secondary">
                Les changements de formule se font depuis la page Abonnement.
              </Typography>
            </Stack>
          )}
        </SectionCard>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2, mt: 3 }}>
        <KpiCard
          label={`Assemblées / ${formatLimit(usage?.limits.assemblies)}`}
          value={usage?.usage.assemblies ?? 0}
          icon={<Church size={22} />}
          loading={usageQuery.isLoading}
        />
        <KpiCard
          label={`Membres / ${formatLimit(usage?.limits.members)}`}
          value={usage?.usage.members ?? 0}
          icon={<Users size={22} />}
          iconBg="#00897B"
          loading={usageQuery.isLoading}
        />
        <KpiCard
          label={`Administrateurs / ${formatLimit(usage?.limits.adminUsers)}`}
          value={usage?.usage.adminUsers ?? 0}
          icon={<ShieldCheck size={22} />}
          iconBg="#7E57C2"
          loading={usageQuery.isLoading}
        />
      </Box>

      <SectionCard title="Capacités de votre formule" subtitle="Suivi de l’utilisation" noPadding>
        <Stack spacing={0} divider={<Box sx={{ borderBottom: '1px solid', borderColor: 'divider' }} />}>
          {[
            ['Régions', usage?.usage.regions ?? 0, usage?.limits.regions],
            ['Districts', usage?.usage.districts ?? 0, usage?.limits.districts],
            ['Assemblées', usage?.usage.assemblies ?? 0, usage?.limits.assemblies],
            ['Membres', usage?.usage.members ?? 0, usage?.limits.members],
            ['Lieux de culte', usage?.usage.preachingPoints ?? 0, usage?.limits.preachingPoints],
            ['Ministères', usage?.usage.ministries ?? 0, usage?.limits.ministries],
          ].map(([label, current, limit]) => (
            <Box key={String(label)} sx={{ p: 2.5 }}>
              <Box display="flex" alignItems="center" justifyContent="space-between" gap={2} mb={1}>
                <Typography variant="body2" fontWeight={700}>
                  {label}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {Number(current).toLocaleString('fr-FR')} / {formatLimit(limit as number | null | undefined)}
                </Typography>
              </Box>
              <LinearProgress variant="determinate" value={usagePercent(Number(current), limit as number | null | undefined)} />
            </Box>
          ))}
        </Stack>
      </SectionCard>

      <Box sx={{ mt: 3 }}>
        <SectionCard title="Formules disponibles" subtitle="Options consultables pour préparer une évolution d’abonnement">
          {plansQuery.isLoading ? (
            <Skeleton height={120} />
          ) : (
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, gap: 2 }}>
              {(plansQuery.data ?? []).map((plan) => (
                <Paper key={plan.id} variant="outlined" sx={{ p: 2, borderRadius: 1 }}>
                  <Typography variant="subtitle1" fontWeight={700}>
                    {plan.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {plan.code}
                  </Typography>
                  <Typography variant="body2" mt={1}>
                    {(plan.monthlyPriceCents / 100).toLocaleString('fr-FR')} {plan.currency} / mois
                  </Typography>
                </Paper>
              ))}
            </Box>
          )}
        </SectionCard>
      </Box>
    </Box>
  );
}
