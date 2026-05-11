'use client';

import { useState } from 'react';
import {
  Box, Button, Chip, MenuItem, TextField, Table, TableHead, TableRow,
  TableCell, TableBody, IconButton, Tooltip, Typography,
} from '@mui/material';
import { Plus, RefreshCw, PenLine } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { useDonations } from '@/features/donations/hooks/useDonations';
import { DonationForm } from '@/features/donations/components/DonationForm';
import { UpdateStatusDialog } from '@/features/donations/components/UpdateStatusDialog';
import { Donation } from '@/types/donation.types';
import { DonationMethod, DonationStatus } from '@/types/enums';

const STATUS_LABELS: Record<DonationStatus, string> = {
  [DonationStatus.PENDING]: 'En attente',
  [DonationStatus.CONFIRMED]: 'Confirmé',
  [DonationStatus.FAILED]: 'Échoué',
  [DonationStatus.REFUNDED]: 'Remboursé',
};
const STATUS_COLORS: Record<DonationStatus, 'default' | 'warning' | 'success' | 'error' | 'info'> = {
  [DonationStatus.PENDING]: 'warning',
  [DonationStatus.CONFIRMED]: 'success',
  [DonationStatus.FAILED]: 'error',
  [DonationStatus.REFUNDED]: 'info',
};
const METHOD_LABELS: Record<DonationMethod, string> = {
  [DonationMethod.CASH]: 'Espèces',
  [DonationMethod.MOBILE_MONEY]: 'Mobile Money',
  [DonationMethod.BANK_TRANSFER]: 'Virement',
  [DonationMethod.CARD]: 'Carte',
  [DonationMethod.OTHER]: 'Autre',
};

function formatAmount(amount: string, currency: string) {
  return `${parseInt(amount, 10).toLocaleString('fr-FR')} ${currency}`;
}

export default function DonationsPage() {
  const [statusFilter, setStatusFilter] = useState('');
  const [methodFilter, setMethodFilter] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [updateTarget, setUpdateTarget] = useState<Donation | null>(null);

  const { data, isLoading, refetch } = useDonations({
    status: statusFilter || undefined,
    method: methodFilter || undefined,
  });

  return (
    <>
      <PageHeader
        title="Dons & Offrandes"
        subtitle="Suivi des contributions financières"
        actions={
          <Button startIcon={<Plus size={16} />} variant="contained" onClick={() => setCreateOpen(true)}>
            Enregistrer un don
          </Button>
        }
      />

      <SectionCard
        title="Liste des dons"
        action={
          <Box display="flex" gap={1} alignItems="center">
            <TextField
              select size="small" label="Statut" value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)} sx={{ minWidth: 130 }}
            >
              <MenuItem value="">Tous</MenuItem>
              {Object.entries(STATUS_LABELS).map(([v, l]) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
            </TextField>
            <TextField
              select size="small" label="Moyen" value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)} sx={{ minWidth: 150 }}
            >
              <MenuItem value="">Tous</MenuItem>
              {Object.entries(METHOD_LABELS).map(([v, l]) => <MenuItem key={v} value={v}>{l}</MenuItem>)}
            </TextField>
            <Tooltip title="Actualiser">
              <IconButton size="small" onClick={() => refetch()}><RefreshCw size={16} /></IconButton>
            </Tooltip>
          </Box>
        }
      >
        {isLoading ? (
          <TableSkeleton rows={8} columns={7} />
        ) : !data?.data.length ? (
          <EmptyState title="Aucun don" description="Aucune contribution enregistrée pour ces filtres." />
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>Référence</TableCell>
                <TableCell>Donateur</TableCell>
                <TableCell>Assemblée</TableCell>
                <TableCell>Montant</TableCell>
                <TableCell>Moyen</TableCell>
                <TableCell>Statut</TableCell>
                <TableCell>Date</TableCell>
                <TableCell align="right">Action</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {data.data.map((don: Donation) => (
                <TableRow key={don.id} hover>
                  <TableCell>
                    <Typography variant="caption" fontFamily="monospace">{don.reference}</Typography>
                  </TableCell>
                  <TableCell>
                    {don.member
                      ? `${don.member.firstName} ${don.member.lastName}`
                      : don.user
                        ? `${don.user.firstName} ${don.user.lastName}`
                        : '—'}
                  </TableCell>
                  <TableCell>{don.assembly?.name ?? '—'}</TableCell>
                  <TableCell>
                    <Typography variant="body2" fontWeight={600}>
                      {formatAmount(don.amount, don.currency)}
                    </Typography>
                  </TableCell>
                  <TableCell>{METHOD_LABELS[don.method as DonationMethod]}</TableCell>
                  <TableCell>
                    <Chip
                      label={STATUS_LABELS[don.status as DonationStatus]}
                      color={STATUS_COLORS[don.status as DonationStatus]}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    {format(new Date(don.createdAt), 'dd MMM yyyy', { locale: fr })}
                  </TableCell>
                  <TableCell align="right">
                    <Tooltip title="Modifier le statut">
                      <IconButton size="small" onClick={() => setUpdateTarget(don)}>
                        <PenLine size={15} />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </SectionCard>

      <DonationForm open={createOpen} onClose={() => setCreateOpen(false)} />

      {updateTarget && (
        <UpdateStatusDialog
          donationId={updateTarget.id}
          currentStatus={updateTarget.status}
          open={!!updateTarget}
          onClose={() => setUpdateTarget(null)}
        />
      )}
    </>
  );
}
