'use client';

import { Box, Button, Grid, Paper, Stack, Typography } from '@mui/material';
import {
  ArrowLeftRight,
  BarChart2,
  Bell,
  Church,
  Globe,
  HandCoins,
  MapPin,
  Package,
  ShoppingCart,
  UserCheck,
  UserPlus,
  UserX,
  Users,
  Workflow,
} from 'lucide-react';
import Link from 'next/link';
import { formatISO, subMonths } from 'date-fns';

import { GenderPieChart } from '@/components/charts/GenderPieChart';
import { MemberEvolutionChart } from '@/components/charts/MemberEvolutionChart';
import { RegionMembersChart } from '@/components/charts/RegionMembersChart';
import { KpiCard } from '@/components/ui/KpiCard';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { usePermissions } from '@/lib/permissions/usePermissions';
import { useAuthStore } from '@/store/authStore';
import { useDashboardStats } from '../hooks/useDashboardStats';
import { useMembersByRegion } from '../hooks/useMembersByRegion';
import { useMembersEvolution } from '../hooks/useMembersEvolution';
import { useNewVisitorStats } from '../hooks/useNewVisitorStats';
import { useShopStats } from '../hooks/useShopStats';

interface QuickAction {
  label: string;
  href: string;
  icon: React.ElementType;
  color: string;
  permission: string;
}

const QUICK_ACTIONS: QuickAction[] = [
  { label: 'Voir les membres', href: '/members', icon: Users, color: '#3F51B5', permission: 'members:read' },
  { label: 'Suivre les visiteurs', href: '/new-visitors', icon: UserPlus, color: '#E65100', permission: 'newcomers:read' },
  { label: 'Voir les pasteurs', href: '/pastors', icon: UserCheck, color: '#2E7D32', permission: 'members:read' },
  { label: 'Publier une annonce', href: '/announcements', icon: Bell, color: '#C62828', permission: 'announcements:read' },
  { label: 'Gérer l’agenda', href: '/events', icon: Workflow, color: '#0277BD', permission: 'events:read' },
  { label: 'Consulter les rapports', href: '/statistics', icon: BarChart2, color: '#7B1FA2', permission: 'statistics:read' },
  { label: 'Articles boutique', href: '/shop', icon: ShoppingCart, color: '#00796B', permission: 'shop:read' },
  { label: 'Dons et offrandes', href: '/donations', icon: HandCoins, color: '#F57F17', permission: 'territory_accounts:read' },
];

function QuickActions() {
  const { can } = usePermissions();
  const visible = QUICK_ACTIONS.filter((action) => can(action.permission));
  if (visible.length === 0) return null;

  return (
    <SectionCard title="Raccourcis utiles">
      <Stack direction="row" flexWrap="wrap" gap={1.5}>
        {visible.map((action) => {
          const Icon = action.icon;
          return (
            <Button
              key={action.href}
              component={Link}
              href={action.href}
              variant="outlined"
              size="small"
              startIcon={<Icon size={15} style={{ color: action.color }} />}
              sx={{
                borderColor: 'divider',
                color: 'text.primary',
                bgcolor: 'background.paper',
                fontWeight: 500,
                fontSize: '0.8rem',
                '&:hover': { borderColor: action.color, bgcolor: `${action.color}10` },
              }}
            >
              {action.label}
            </Button>
          );
        })}
      </Stack>
    </SectionCard>
  );
}

export function DashboardOverview() {
  const { user } = useAuthStore();
  const { can, isNational } = usePermissions();

  const canMembers = can('members:read');
  const canGeo = can('regions:read') || can('members:read');
  const canStats = can('statistics:read');
  const canNewcomers = can('newcomers:read');
  const canShop = can('shop:orders_read');
  const canDonations = can('territory_accounts:read');
  const canDashboardStats = canStats || canMembers || canGeo || canDonations;

  const { data: stats, isLoading: statsLoading } = useDashboardStats(canDashboardStats);
  const { data: regionStats } = useMembersByRegion(canStats && isNational);
  const { data: evolution } = useMembersEvolution({
    from: formatISO(subMonths(new Date(), 12), { representation: 'date' }),
    to: formatISO(new Date(), { representation: 'date' }),
  }, canStats);
  const { data: shopStats, isLoading: shopLoading } = useShopStats(canShop);
  const { activeCount, integratedCount, isLoading: newcomerLoading } = useNewVisitorStats(canNewcomers);

  const hasAnyKpi = canMembers || canGeo || canNewcomers || canShop || canDonations;

  return (
    <Box>
      <PageHeader
        title={`Bonjour, ${user?.firstName ?? 'bienvenue'}`}
        subtitle="Un aperçu clair de votre activité et des actions disponibles pour votre rôle."
      />

      {!hasAnyKpi && !canStats && (
        <Paper variant="outlined" sx={{ p: 4, textAlign: 'center', borderRadius: 3, mt: 2 }}>
          <Typography variant="h6" fontWeight={700} gutterBottom>
            Bienvenue dans votre espace
          </Typography>
          <Typography color="text.secondary" maxWidth={480} mx="auto">
            Votre compte est actif. Contactez votre administrateur pour obtenir l’accès aux espaces dont vous avez besoin.
          </Typography>
        </Paper>
      )}

      {canMembers && (
        <>
          <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ mb: 1, display: 'block' }}>
            Membres
          </Typography>
          <Grid container spacing={2} mb={2}>
            <Grid item xs={6} sm={4} md={3}>
              <KpiCard label="Membres enregistrés" value={stats?.members.total ?? 0} icon={<Users size={20} />} iconBg="#3F51B5" loading={statsLoading} />
            </Grid>
            <Grid item xs={6} sm={4} md={3}>
              <KpiCard label="Actifs" value={stats?.members.active ?? 0} icon={<UserCheck size={20} />} iconBg="#2E7D32" loading={statsLoading} />
            </Grid>
            <Grid item xs={6} sm={4} md={3}>
              <KpiCard label="Hommes enregistrés" value={stats?.members.male ?? 0} icon={<UserCheck size={20} />} iconBg="#0277BD" loading={statsLoading} />
            </Grid>
            <Grid item xs={6} sm={4} md={3}>
              <KpiCard label="Femmes enregistrées" value={stats?.members.female ?? 0} icon={<UserX size={20} />} iconBg="#C62828" loading={statsLoading} />
            </Grid>
            <Grid item xs={6} sm={4} md={3}>
              <KpiCard label="Transferts en attente" value={stats?.transfers.pending ?? 0} icon={<ArrowLeftRight size={20} />} iconBg="#E65100" loading={statsLoading} />
            </Grid>
          </Grid>
        </>
      )}

      {canGeo && (
        <>
          <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ mb: 1, display: 'block' }}>
            Implantations
          </Typography>
          <Grid container spacing={2} mb={2}>
            {isNational && (
              <>
                <Grid item xs={6} sm={4} md={3}>
                  <KpiCard label="Régions" value={stats?.geography.regions ?? 0} icon={<Globe size={20} />} iconBg="#303F9F" loading={statsLoading} />
                </Grid>
                <Grid item xs={6} sm={4} md={3}>
                  <KpiCard label="Districts" value={stats?.geography.districts ?? 0} icon={<MapPin size={20} />} iconBg="#0277BD" loading={statsLoading} />
                </Grid>
              </>
            )}
            <Grid item xs={6} sm={4} md={3}>
              <KpiCard label="Assemblées" value={stats?.geography.assemblies ?? 0} icon={<Church size={20} />} iconBg="#E65100" loading={statsLoading} />
            </Grid>
            <Grid item xs={6} sm={4} md={3}>
              <KpiCard label="Ministères" value={stats?.geography.ministries ?? 0} icon={<Workflow size={20} />} iconBg="#7B1FA2" loading={statsLoading} />
            </Grid>
          </Grid>
        </>
      )}

      {canNewcomers && (
        <>
          <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ mb: 1, display: 'block' }}>
            Nouveaux visiteurs
          </Typography>
          <Grid container spacing={2} mb={2}>
            <Grid item xs={6} sm={4} md={3}>
              <KpiCard label="En suivi actif" value={activeCount} icon={<UserPlus size={20} />} iconBg="#E65100" loading={newcomerLoading} />
            </Grid>
            <Grid item xs={6} sm={4} md={3}>
              <KpiCard label="Visiteurs intégrés" value={integratedCount} icon={<UserCheck size={20} />} iconBg="#2E7D32" loading={newcomerLoading} />
            </Grid>
          </Grid>
        </>
      )}

      {canShop && (
        <>
          <Typography variant="overline" color="text.secondary" fontWeight={700} sx={{ mb: 1, display: 'block' }}>
            Boutique
          </Typography>
          <Grid container spacing={2} mb={2}>
            <Grid item xs={6} sm={4} md={3}>
              <KpiCard label="Produits disponibles" value={shopStats?.totalProducts ?? 0} icon={<Package size={20} />} iconBg="#00796B" loading={shopLoading} />
            </Grid>
            <Grid item xs={6} sm={4} md={3}>
              <KpiCard label="Commandes totales" value={shopStats?.totalOrders ?? 0} icon={<ShoppingCart size={20} />} iconBg="#0277BD" loading={shopLoading} />
            </Grid>
            <Grid item xs={6} sm={4} md={3}>
              <KpiCard label="En attente" value={shopStats?.pendingOrders ?? 0} icon={<ShoppingCart size={20} />} iconBg="#C62828" loading={shopLoading} />
            </Grid>
          </Grid>
        </>
      )}

      {canStats && (
        <>
          <Grid container spacing={2} mb={2} mt={0.5}>
            <Grid item xs={12} md={8}>
              <SectionCard title="Évolution des membres sur 12 mois">
                {evolution ? <MemberEvolutionChart data={evolution} /> : <Box height={280} />}
              </SectionCard>
            </Grid>
            <Grid item xs={12} md={4}>
              <SectionCard title="Répartition hommes / femmes">
                {stats ? <GenderPieChart male={stats.members.male} female={stats.members.female} /> : <Box height={220} />}
              </SectionCard>
            </Grid>
          </Grid>

          {isNational && regionStats && regionStats.length > 0 && (
            <Grid container spacing={2} mb={2}>
              <Grid item xs={12} md={6}>
                <SectionCard title="Régions les plus représentées">
                  <RegionMembersChart data={regionStats} />
                </SectionCard>
              </Grid>
            </Grid>
          )}
        </>
      )}

      <Box mt={2}>
        <QuickActions />
      </Box>
    </Box>
  );
}
