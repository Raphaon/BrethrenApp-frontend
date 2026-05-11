'use client';

import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Grid, TextField, MenuItem,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { DonationStatus } from '@/types/enums';
import { UpdateDonationStatusDto } from '@/types/donation.types';
import { useUpdateDonationStatus } from '../hooks/useUpdateDonationStatus';

const STATUSES: { value: DonationStatus; label: string }[] = [
  { value: DonationStatus.PENDING, label: 'En attente' },
  { value: DonationStatus.CONFIRMED, label: 'Confirmé' },
  { value: DonationStatus.FAILED, label: 'Échoué' },
  { value: DonationStatus.REFUNDED, label: 'Remboursé' },
];

interface Props {
  donationId: string;
  currentStatus: DonationStatus;
  open: boolean;
  onClose: () => void;
}

export function UpdateStatusDialog({ donationId, currentStatus, open, onClose }: Props) {
  const update = useUpdateDonationStatus(donationId);
  const { control, handleSubmit } = useForm<UpdateDonationStatusDto>({
    defaultValues: { status: currentStatus },
  });

  const onSubmit = (data: UpdateDonationStatusDto) => {
    update.mutate(data, { onSuccess: onClose });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Mettre à jour le statut</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0 }}>
            <Grid item xs={12}>
              <Controller
                name="status"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="Statut" fullWidth select>
                    {STATUSES.map((s) => <MenuItem key={s.value} value={s.value}>{s.label}</MenuItem>)}
                  </TextField>
                )}
              />
            </Grid>
            <Grid item xs={12}>
              <Controller
                name="notes"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="Notes" fullWidth multiline rows={2} />
                )}
              />
            </Grid>
            <Grid item xs={12}>
              <Controller
                name="providerReference"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="Référence transaction" fullWidth />
                )}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Annuler</Button>
          <Button type="submit" variant="contained" disabled={update.isPending}>
            {update.isPending ? 'Mise à jour...' : 'Confirmer'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
