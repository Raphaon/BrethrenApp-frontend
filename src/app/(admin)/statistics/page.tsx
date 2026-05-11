'use client';

import { useState } from 'react';
import { Tabs, Tab, Box } from '@mui/material';
import { PageHeader } from '@/components/ui/PageHeader';
import { DashboardOverview } from '@/features/statistics/components/DashboardOverview';
import { StatsByRegionTab } from '@/features/statistics/components/StatsByRegionTab';
import { StatsByDistrictTab } from '@/features/statistics/components/StatsByDistrictTab';
import { StatsByAssemblyTab } from '@/features/statistics/components/StatsByAssemblyTab';
import { StatsByMinistryTab } from '@/features/statistics/components/StatsByMinistryTab';
import { EvolutionTab } from '@/features/statistics/components/EvolutionTab';
import { DonationsStatsTab } from '@/features/statistics/components/DonationsStatsTab';

export default function StatisticsPage() {
  const [tab, setTab] = useState(0);

  return (
    <>
      <PageHeader title="Statistiques" subtitle="Analyse des données de la Mission" />
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 2 }}>
        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab label="Vue globale" />
          <Tab label="Par région" />
          <Tab label="Par district" />
          <Tab label="Par assemblée" />
          <Tab label="Par ministère" />
          <Tab label="Évolution" />
          <Tab label="Dons" />
        </Tabs>
      </Box>
      {tab === 0 && <DashboardOverview />}
      {tab === 1 && <StatsByRegionTab />}
      {tab === 2 && <StatsByDistrictTab />}
      {tab === 3 && <StatsByAssemblyTab />}
      {tab === 4 && <StatsByMinistryTab />}
      {tab === 5 && <EvolutionTab />}
      {tab === 6 && <DonationsStatsTab />}
    </>
  );
}
