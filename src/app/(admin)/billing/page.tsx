'use client';

import {
  Alert, Box, Button, Card, CardContent, Chip, CircularProgress,
  Divider, Grid, LinearProgress, Stack, Typography,
} from '@mui/material';
import { BarChart2, CheckCircle, Crown, ShieldCheck, TrendingUp, Users, Building2, X } from 'lucide-react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';

interface Plan {
  id: string;
  code: string;
  name: string;
  monthlyPriceCents: number;
  maxMembers: number | null;
  maxAssemblies: number | null;
  maxAdminUsers: number | null;
  allowRegions: boolean;
  allowAdvancedReports: boolean;
}

interface UsageStats {
  usage: {
    members: number;
    assemblies: number;
    adminUsers: number;
    regions: number;
    districts: number;
    ministries: number;
  };
  plan: Plan;
}

function UsageBar({ label, current, max, icon }: {
  label: string;
  current: number;
  max: number | null;
  icon: React.ReactNode;
}) {
  const pct = max ? Math.min((current / max) * 100, 100) : 0;
  const isUnlimited = max === null || max >= 99999;

  return (
    <Box>
      <Stack direction="row" justifyContent="space-between" alignItems="center" mb={0.5}>
        <Stack direction="row" alignItems="center" gap={0.75}>
          {icon}
          <Typography variant="body2">{label}</Typography>
        </Stack>
        <Typography variant="caption" color={pct >= 90 ? 'error' : 'text.secondary'}>
          {isUnlimited ? `${current} / ∞` : `${current} / ${max}`}
        </Typography>
      </Stack>
      {!isUnlimited && (
        <LinearProgress
          variant="determinate"
          value={pct}
          color={pct >= 90 ? 'error' : pct >= 70 ? 'warning' : 'primary'}
          sx={{ height: 6, borderRadius: 3 }}
        />
      )}
    </Box>
  );
}

function PlanCard({ plan, isCurrent, onUpgrade, loading }: {
  plan: Plan;
  isCurrent: boolean;
  onUpgrade: () => void;
  loading: boolean;
}) {
  const price = plan.monthlyPriceCents === 0
    ? 'Gratuit'
    : `${(plan.monthlyPriceCents / 100).toLocaleString('fr-FR')} XAF/mois`;

  return (
    <Card
      variant="outlined"
      sx={{
        borderColor: isCurrent ? 'primary.main' : 'divider',
        borderWidth: isCurrent ? 2 : 1,
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <CardContent sx={{ flex: 1 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" mb={1}>
          <Box>
            <Typography variant="h6" fontWeight={700}>{plan.name}</Typography>
            <Typography variant="h5" color="primary.main" fontWeight={800}>{price}</Typography>
          </Box>
          {isCurrent && <Chip label="Plan actuel" color="primary" size="small" icon={<CheckCircle size={12} />} />}
        </Stack>

        <Divider sx={{ my: 1.5 }} />

        <Stack spacing={0.75}>
          <Stack direction="row" alignItems="center" gap={0.75}>
            <Users size={14} />
            <Typography variant="caption" color="text.secondary">
              {plan.maxMembers ?? '∞'} membres
            </Typography>
          </Stack>
          <Stack direction="row" alignItems="center" gap={0.75}>
            <Building2 size={14} />
            <Typography variant="caption" color="text.secondary">
              {plan.maxAssemblies ?? '∞'} assemblées
            </Typography>
          </Stack>
          <Stack direction="row" alignItems="center" gap={0.75}>
            <ShieldCheck size={14} />
            <Typography variant="caption" color="text.secondary">
              {plan.maxAdminUsers ?? '∞'} administrateurs
            </Typography>
          </Stack>
          <Stack direction="row" alignItems="center" gap={0.75}>
            {plan.allowRegions ? <CheckCircle size={14} /> : <X size={14} />}
            <Typography variant="caption" color={plan.allowRegions ? 'success.main' : 'text.disabled'}>
              Régions et districts
            </Typography>
          </Stack>
          <Stack direction="row" alignItems="center" gap={0.75}>
            {plan.allowAdvancedReports ? <BarChart2 size={14} /> : <X size={14} />}
            <Typography variant="caption" color={plan.allowAdvancedReports ? 'success.main' : 'text.disabled'}>
              Rapports détaillés
            </Typography>
          </Stack>
        </Stack>
      </CardContent>

      {!isCurrent && (
        <Box p={2} pt={0}>
          <Button
            fullWidth
            variant={plan.monthlyPriceCents === 0 ? 'outlined' : 'contained'}
            onClick={onUpgrade}
            disabled={loading}
            startIcon={loading ? <CircularProgress size={14} /> : <TrendingUp size={14} />}
          >
            {plan.monthlyPriceCents === 0 ? 'Passer à la formule gratuite' : 'Choisir cette formule'}
          </Button>
        </Box>
      )}
    </Card>
  );
}

export default function BillingPage() {
  const qc = useQueryClient();

  const { data: subscriptionData, isLoading: subLoading } = useQuery({
    queryKey: ['billing-subscription'],
    queryFn: () => api.get<{ data: { plan: Plan; status: string } }>(E.billing.subscription).then((r) => r.data.data),
  });

  const { data: usageData, isLoading: usageLoading } = useQuery({
    queryKey: ['billing-usage'],
    queryFn: () => api.get<{ data: UsageStats }>(E.billing.usage).then((r) => r.data.data),
  });

  const { data: plansData } = useQuery({
    queryKey: ['billing-plans'],
    queryFn: () => api.get<{ data: Plan[] }>(E.billing.plans).then((r) => r.data.data),
  });

  const upgradeMutation = useMutation({
    mutationFn: (planCode: string) => api.post(E.billing.upgrade, { planCode }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['billing-subscription'] });
      qc.invalidateQueries({ queryKey: ['billing-usage'] });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: () => api.post(E.billing.cancel),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['billing-subscription'] });
      qc.invalidateQueries({ queryKey: ['billing-usage'] });
    },
  });

  if (subLoading || usageLoading) {
    return <Box display="flex" justifyContent="center" py={8}><CircularProgress /></Box>;
  }

  const currentPlanCode = subscriptionData?.plan?.code;
  const usage = usageData?.usage;
  const plan = usageData?.plan;

  return (
    <Box>
      <PageHeader
        title="Abonnement"
        subtitle="Suivez votre formule actuelle et les capacités disponibles."
      />

      {/* Utilisation actuelle */}
      <SectionCard title={`Plan actuel : ${subscriptionData?.plan?.name ?? '—'}`}>
        {usage && plan && (
          <Grid container spacing={3}>
            <Grid item xs={12} sm={6}>
              <UsageBar label="Membres" current={usage.members} max={plan.maxMembers} icon={<Users size={14} />} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <UsageBar label="Assemblées" current={usage.assemblies} max={plan.maxAssemblies} icon={<Building2 size={14} />} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <UsageBar label="Administrateurs" current={usage.adminUsers} max={plan.maxAdminUsers} icon={<Users size={14} />} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <UsageBar label="Ministères" current={usage.ministries} max={null} icon={<Building2 size={14} />} />
            </Grid>
          </Grid>
        )}

        {currentPlanCode !== 'FREE' && (
          <Box mt={3}>
            <Button
              variant="outlined"
              color="error"
              size="small"
              startIcon={<X size={14} />}
              onClick={() => cancelMutation.mutate()}
              disabled={cancelMutation.isPending}
            >
              Passer à la formule gratuite
            </Button>
          </Box>
        )}
      </SectionCard>

      {/* Comparaison des plans */}
      <Box mt={3}>
        <Typography variant="h6" fontWeight={700} mb={2}>Formules disponibles</Typography>
        {upgradeMutation.isError && (
          <Alert severity="error" sx={{ mb: 2 }}>
            Une erreur est survenue lors du changement de plan.
          </Alert>
        )}
        {upgradeMutation.isSuccess && (
          <Alert severity="success" sx={{ mb: 2 }}>
            Formule mise à jour avec succès.
          </Alert>
        )}
        <Grid container spacing={2}>
          {(plansData ?? []).map((p) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={p.id}>
              <PlanCard
                plan={p}
                isCurrent={p.code === currentPlanCode}
                onUpgrade={() => upgradeMutation.mutate(p.code)}
                loading={upgradeMutation.isPending}
              />
            </Grid>
          ))}
        </Grid>
      </Box>
    </Box>
  );
}
