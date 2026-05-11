'use client';

import { Box, CircularProgress } from '@mui/material';
import { useMemberHistory } from '../hooks/useMemberHistory';
import { ActivityTimeline } from '@/components/ui/ActivityTimeline';
import { ErrorState } from '@/components/ui/ErrorState';
import { EmptyState } from '@/components/ui/EmptyState';

interface Props { memberId: string }

export function MemberHistoryTab({ memberId }: Props) {
  const { data, isLoading, isError, refetch } = useMemberHistory(memberId);

  if (isLoading) return <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>;
  if (isError) return <ErrorState onRetry={refetch} />;

  const history = data;
  if (!history) return <EmptyState title="Aucun historique" />;

  const items = [
    ...(history.transfers ?? []).map((t) => ({
      id: `transfer-${t.createdAt}`,
      date: t.createdAt,
      label: `Transfert ${t.status.toLowerCase()}`,
      description: `${t.fromAssembly?.name ?? '?'} → ${t.toAssembly?.name ?? '?'}`,
    })),
    ...(history.ministryHistory ?? []).map((m) => ({
      id: `ministry-${m.joinedAt}`,
      date: m.joinedAt,
      label: `Ministère : ${m.ministry?.name ?? '?'}`,
      description: `Rôle : ${m.role}${m.leftAt ? ` (jusqu'au ${m.leftAt})` : ''}`,
    })),
  ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  if (!items.length) return <EmptyState title="Aucun historique enregistré" />;

  return (
    <Box>
      <ActivityTimeline items={items} />
    </Box>
  );
}
