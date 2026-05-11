'use client';

import { Grid, Typography, Box, Chip, Table, TableHead, TableRow, TableCell, TableBody, Card, CardContent } from '@mui/material';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import { ApiResponse } from '@/types/api.types';
import { SectionCard } from '@/components/ui/SectionCard';
import { TableSkeleton } from '@/components/ui/TableSkeleton';

interface DonationStats {
  total: number;
  confirmedCount: number;
  confirmedAmount: string;
  byStatus: { status: string; count: number; amount: string }[];
  byMethod: { method: string; count: number; amount: string }[];
}

const STATUS_LABELS: Record<string, string> = {
  PENDING: 'En attente', CONFIRMED: 'Confirmé', FAILED: 'Échoué', REFUNDED: 'Remboursé',
};
const METHOD_LABELS: Record<string, string> = {
  CASH: 'Espèces', MOBILE_MONEY: 'Mobile Money', BANK_TRANSFER: 'Virement', CARD: 'Carte', OTHER: 'Autre',
};

function fmt(amount: string) {
  return `${parseInt(amount, 10).toLocaleString('fr-FR')} XAF`;
}

export function DonationsStatsTab() {
  const { data, isLoading } = useQuery({
    queryKey: queryKeys.donationStats(),
    queryFn: () =>
      api.get<ApiResponse<DonationStats>>(E.statistics.donations).then((r) => r.data.data),
  });

  if (isLoading) return <TableSkeleton rows={4} columns={3} />;
  if (!data) return null;

  return (
    <Box sx={{ mt: 2 }}>
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          { label: 'Total des dons', value: data.total },
          { label: 'Dons confirmés', value: data.confirmedCount },
          { label: 'Montant confirmé', value: fmt(data.confirmedAmount) },
        ].map((kpi) => (
          <Grid item xs={12} sm={4} key={kpi.label}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="caption" color="text.secondary">{kpi.label}</Typography>
                <Typography variant="h5" fontWeight={700} sx={{ mt: 0.5 }}>{kpi.value}</Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <SectionCard title="Par statut">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Statut</TableCell>
                  <TableCell align="right">Nombre</TableCell>
                  <TableCell align="right">Montant</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.byStatus.map((row) => (
                  <TableRow key={row.status}>
                    <TableCell>
                      <Chip label={STATUS_LABELS[row.status] ?? row.status} size="small" />
                    </TableCell>
                    <TableCell align="right">{row.count}</TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight={600}>{fmt(row.amount)}</Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </SectionCard>
        </Grid>
        <Grid item xs={12} md={6}>
          <SectionCard title="Par moyen de paiement (confirmés)">
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>Moyen</TableCell>
                  <TableCell align="right">Nombre</TableCell>
                  <TableCell align="right">Montant</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {data.byMethod.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={3} align="center">
                      <Typography variant="body2" color="text.secondary">Aucun don confirmé</Typography>
                    </TableCell>
                  </TableRow>
                ) : data.byMethod.map((row) => (
                  <TableRow key={row.method}>
                    <TableCell>{METHOD_LABELS[row.method] ?? row.method}</TableCell>
                    <TableCell align="right">{row.count}</TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight={600}>{fmt(row.amount)}</Typography>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </SectionCard>
        </Grid>
      </Grid>
    </Box>
  );
}
