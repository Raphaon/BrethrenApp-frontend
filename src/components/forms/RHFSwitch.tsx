import { Controller, useFormContext } from 'react-hook-form';
import { FormControlLabel, Switch } from '@mui/material';

interface RHFSwitchProps {
  name: string;
  label: string;
}

export function RHFSwitch({ name, label }: RHFSwitchProps) {
  const { control } = useFormContext();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => (
        <FormControlLabel control={<Switch {...field} checked={field.value ?? false} />} label={label} />
      )}
    />
  );
}
