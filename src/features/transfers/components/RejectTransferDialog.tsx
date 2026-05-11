'use client';

import { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, TextField, Typography } from '@mui/material';
import { useRejectTransfer } from '../hooks/useRejectTransfer';
import { Transfer } from '@/types/transfer.types';

interface Props { transfer: Transfer; open: boolean; onClose: () => void }

export function RejectTransferDialog({ transfer, open, onClose }: Props) {
  const [reason, setReason] = useState('');
  const reject = useRejectTransfer();

  const handleConfirm = async () => {
    await reject.mutateAsync({ id: transfer.id, dto: { rejectionReason: reason } });
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Rejeter le transfert</DialogTitle>
      <DialogContent>
        <Typography variant="body2" mb={2}>
          Membre : <strong>{transfer.member?.firstName} {transfer.member?.lastName}</strong>
        </Typography>
        <TextField
          label="Motif du rejet" multiline rows={3} value={reason} onChange={(e) => setReason(e.target.value)}
          fullWidth size="small" required
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Annuler</Button>
        <Button variant="contained" color="error" onClick={handleConfirm} disabled={!reason || reject.isPending}>
          Rejeter
        </Button>
      </DialogActions>
    </Dialog>
  );
}
