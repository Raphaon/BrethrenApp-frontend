'use client';

import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Grid, TextField, MenuItem, InputAdornment,
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { DonationMethod } from '@/types/enums';
import { CreateDonationDto } from '@/types/donation.types';
import { useCreateDonation } from '../hooks/useCreateDonation';

const METHODS: { value: DonationMethod; label: string }[] = [
  { value: DonationMethod.CASH, label: 'Espèces' },
  { value: DonationMethod.MOBILE_MONEY, label: 'Mobile Money' },
  { value: DonationMethod.BANK_TRANSFER, label: 'Virement bancaire' },
  { value: DonationMethod.CARD, label: 'Carte bancaire' },
  { value: DonationMethod.OTHER, label: 'Autre' },
];

interface Props {
  open: boolean;
  onClose: () => void;
}

export function DonationForm({ open, onClose }: Props) {
  const create = useCreateDonation();
  const { control, handleSubmit, reset } = useForm<CreateDonationDto>({
    defaultValues: { amount: 0, currency: 'XAF', method: DonationMethod.CASH, purpose: '', provider: '', providerReference: '', notes: '' },
  });

  const onSubmit = (data: CreateDonationDto) => {
    create.mutate(data, {
      onSuccess: () => { reset(); onClose(); },
    });
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>Enregistrer un don</DialogTitle>
      <form onSubmit={handleSubmit(onSubmit)}>
        <DialogContent>
          <Grid container spacing={2} sx={{ mt: 0 }}>
            <Grid item xs={8}>
              <Controller
                name="amount"
                control={control}
                rules={{ required: true, min: 1 }}
                render={({ field, fieldState }) => (
                  <TextField
                    {...field}
                    label="Montant"
                    type="number"
                    fullWidth
                    error={!!fieldState.error}
                    InputProps={{ startAdornment: <InputAdornment position="start">XAF</InputAdornment> }}
                  />
                )}
              />
            </Grid>
            <Grid item xs={4}>
              <Controller
                name="currency"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="Devise" fullWidth select>
                    <MenuItem value="XAF">XAF</MenuItem>
                    <MenuItem value="EUR">EUR</MenuItem>
                    <MenuItem value="USD">USD</MenuItem>
                  </TextField>
                )}
              />
            </Grid>
            <Grid item xs={12}>
              <Controller
                name="method"
                control={control}
                rules={{ required: true }}
                render={({ field }) => (
                  <TextField {...field} label="Moyen de paiement" fullWidth select>
                    {METHODS.map((m) => <MenuItem key={m.value} value={m.value}>{m.label}</MenuItem>)}
                  </TextField>
                )}
              />
            </Grid>
            <Grid item xs={12}>
              <Controller
                name="purpose"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="Motif (dîme, offrande...)" fullWidth />
                )}
              />
            </Grid>
            <Grid item xs={12}>
              <Controller
                name="provider"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="Opérateur (ex: MTN, Orange)" fullWidth />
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
            <Grid item xs={12}>
              <Controller
                name="notes"
                control={control}
                render={({ field }) => (
                  <TextField {...field} label="Notes" fullWidth multiline rows={2} />
                )}
              />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Annuler</Button>
          <Button type="submit" variant="contained" disabled={create.isPending}>
            {create.isPending ? 'Enregistrement...' : 'Enregistrer'}
          </Button>
        </DialogActions>
      </form>
    </Dialog>
  );
}
