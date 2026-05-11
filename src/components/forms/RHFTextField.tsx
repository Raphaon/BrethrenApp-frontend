import { Controller, useFormContext } from 'react-hook-form';
import { TextField, TextFieldProps } from '@mui/material';

type RHFTextFieldProps = TextFieldProps & { name: string };

export function RHFTextField({ name, ...props }: RHFTextFieldProps) {
  const { control } = useFormContext();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <TextField
          {...field}
          {...props}
          error={!!error}
          helperText={error?.message ?? props.helperText}
          value={field.value ?? ''}
          fullWidth
        />
      )}
    />
  );
}
