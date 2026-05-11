'use client';

import { useState } from 'react';
import {
  Table, TableHead, TableRow, TableCell, TableBody, IconButton, Typography,
  Box, Chip, TextField, InputAdornment, Button, Dialog, DialogTitle,
  DialogContent, DialogActions,
} from '@mui/material';
import { Pencil, Trash2, Plus, Minus } from 'lucide-react';
import { TerritoryAccount, useAdjustBalance, useDeleteTerritoryAccount } from '../hooks/useTerritoryAccounts';

interface Props {
  accounts: TerritoryAccount[];
  onEdit: (account: TerritoryAccount) => void;
  canWrite: boolean;
}

function AdjustDialog({ account, onClose }: { account: TerritoryAccount; onClose: () => void }) {
  const [amount, setAmount] = useState('');
  const adjust = useAdjustBalance(account.id);

  const handleAdjust = async (sign: 1 | -1) => {
    const val = parseFloat(amount);
    if (isNaN(val) || val <= 0) return;
    await adjust.mutateAsync(sign * val);
    onClose();
  };

  return (
    <Dialog open onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Ajuster le solde — {account.accountName}</DialogTitle>
      <DialogContent>
        <Typography variant="body2" mb={2}>Solde actuel : <strong>{Number(account.balance).toLocaleString()} {account.currency}</strong></Typography>
        <TextField
          label="Montant"
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          fullWidth
          size="small"
          inputProps={{ min: 0 }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="inherit">Annuler</Button>
        <Button startIcon={<Minus size={14} />} color="error" onClick={() => handleAdjust(-1)} disabled={adjust.isPending}>Débiter</Button>
        <Button startIcon={<Plus size={14} />} color="success" onClick={() => handleAdjust(1)} disabled={adjust.isPending}>Créditer</Button>
      </DialogActions>
    </Dialog>
  );
}

export function TerritoryAccountsTable({ accounts, onEdit, canWrite }: Props) {
  const [adjustTarget, setAdjustTarget] = useState<TerritoryAccount | null>(null);
  const deleteAccount = useDeleteTerritoryAccount();

  const getTerritoryLabel = (a: TerritoryAccount) =>
    a.assembly?.name ?? a.district?.name ?? a.region?.name ?? '—';

  return (
    <>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>Compte</TableCell>
            <TableCell>Territoire</TableCell>
            <TableCell>Banque / Mobile</TableCell>
            <TableCell align="right">Solde</TableCell>
            <TableCell>Statut</TableCell>
            {canWrite && <TableCell align="center">Actions</TableCell>}
          </TableRow>
        </TableHead>
        <TableBody>
          {accounts.length === 0 && (
            <TableRow>
              <TableCell colSpan={6} align="center">
                <Typography variant="body2" color="text.secondary" py={2}>Aucun compte</Typography>
              </TableCell>
            </TableRow>
          )}
          {accounts.map((a) => (
            <TableRow key={a.id} hover>
              <TableCell>
                <Typography variant="body2" fontWeight={500}>{a.accountName}</Typography>
                {a.accountNumber && <Typography variant="caption" color="text.secondary">{a.accountNumber}</Typography>}
              </TableCell>
              <TableCell>
                <Typography variant="body2">{getTerritoryLabel(a)}</Typography>
              </TableCell>
              <TableCell>
                <Typography variant="body2">{a.bankName ?? a.mobileMoneyNumber ?? '—'}</Typography>
              </TableCell>
              <TableCell align="right">
                <Typography variant="body2" fontWeight={500} color={Number(a.balance) < 0 ? 'error.main' : 'success.main'}>
                  {Number(a.balance).toLocaleString()} {a.currency}
                </Typography>
              </TableCell>
              <TableCell>
                <Chip label={a.isActive ? 'Actif' : 'Inactif'} color={a.isActive ? 'success' : 'default'} size="small" />
              </TableCell>
              {canWrite && (
                <TableCell align="center">
                  <Box display="flex" gap={0.5} justifyContent="center">
                    <IconButton size="small" title="Ajuster le solde" onClick={() => setAdjustTarget(a)}>
                      <Plus size={14} />
                    </IconButton>
                    <IconButton size="small" onClick={() => onEdit(a)}>
                      <Pencil size={14} />
                    </IconButton>
                    <IconButton size="small" color="error" onClick={() => deleteAccount.mutate(a.id)}>
                      <Trash2 size={14} />
                    </IconButton>
                  </Box>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {adjustTarget && <AdjustDialog account={adjustTarget} onClose={() => setAdjustTarget(null)} />}
    </>
  );
}
