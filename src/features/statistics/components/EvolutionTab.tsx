'use client';

import { Box, CircularProgress, Typography } from '@mui/material';
import { useMembersEvolution } from '../hooks/useMembersEvolution';
import { MemberEvolutionChart } from '@/components/charts/MemberEvolutionChart';
import { ErrorState } from '@/components/ui/ErrorState';

export function EvolutionTab() {
  const { data, isLoading, isError, refetch } = useMembersEvolution();

  if (isLoading) return <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>;
  if (isError) return <ErrorState onRetry={refetch} />;

  return (
    <Box>
      <Typography variant="subtitle2" mb={2}>Évolution des effectifs dans le temps</Typography>
      <MemberEvolutionChart data={data ?? []} />
    </Box>
  );
}
