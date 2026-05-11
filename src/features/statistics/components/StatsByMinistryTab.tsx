'use client';

import { Box, CircularProgress, Typography, Chip } from '@mui/material';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { useMembersByMinistry } from '../hooks/useMembersByMinistry';
import { ErrorState } from '@/components/ui/ErrorState';

export function StatsByMinistryTab() {
  const { data, isLoading, isError, refetch } = useMembersByMinistry();

  if (isLoading) return <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>;
  if (isError) return <ErrorState onRetry={refetch} />;

  const chartData = data?.data ?? [];

  return (
    <Box>
      <Box display="flex" alignItems="center" gap={1} mb={2}>
        <Typography variant="subtitle2">Membres par ministère</Typography>
        <Chip label={`${chartData.length} ministères`} size="small" variant="outlined" />
      </Box>
      <ResponsiveContainer width="100%" height={Math.max(300, chartData.length * 28)}>
        <BarChart data={chartData} layout="vertical" margin={{ left: 130, right: 24 }}>
          <CartesianGrid strokeDasharray="3 3" horizontal={false} />
          <XAxis type="number" tick={{ fontSize: 11 }} />
          <YAxis dataKey="ministry" type="category" width={130} tick={{ fontSize: 11 }} />
          <Tooltip formatter={(v) => [v, 'Membres']} />
          <Bar dataKey="count" fill="#2E7D32" radius={[0, 4, 4, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </Box>
  );
}
