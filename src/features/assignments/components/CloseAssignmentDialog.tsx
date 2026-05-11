'use client';

import { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
} from '@mui/material';
import { useCloseAssignment } from '../hooks/useCloseAssignment';
import { Assignment } from '@/types/assignment.types';

interface Props {
  assignment: Assignment;
  open: boolean;
  onClose: () => void;
}

export function CloseAssignmentDialog({ assignment, open, onClose }: Props) {
  const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
  const close = useCloseAssignment();

  const handleConfirm = async () => {
    await close.mutateAsync({ id: assignment.id, endDate });
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Cloturer l&apos;affectation</DialogTitle>
      <DialogContent>
        <Typography variant="body2" mb={2}>
          Pasteur :{' '}
          <strong>
            {assignment.pastor?.member?.firstName} {assignment.pastor?.member?.lastName}
          </strong>
        </Typography>
        <TextField
          label="Date de fin"
          type="date"
          value={endDate}
          onChange={(event) => setEndDate(event.target.value)}
          fullWidth
          size="small"
          InputLabelProps={{ shrink: true }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Annuler</Button>
        <Button variant="contained" color="warning" onClick={handleConfirm} disabled={close.isPending}>
          Cloturer
        </Button>
      </DialogActions>
    </Dialog>
  );
}
