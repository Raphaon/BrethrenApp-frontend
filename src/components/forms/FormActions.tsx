import { Box, Button, CircularProgress } from '@mui/material';

interface FormActionsProps {
  onCancel: () => void;
  submitLabel?: string;
  isLoading?: boolean;
  disabled?: boolean;
}

export function FormActions({ onCancel, submitLabel = 'Sauvegarder', isLoading, disabled }: FormActionsProps) {
  return (
    <Box display="flex" justifyContent="flex-end" gap={1.5} mt={3} pt={2} borderTop="1px solid" borderColor="divider">
      <Button variant="outlined" color="inherit" onClick={onCancel} disabled={isLoading}>
        Annuler
      </Button>
      <Button
        type="submit"
        variant="contained"
        disabled={isLoading ?? disabled}
        startIcon={isLoading ? <CircularProgress size={16} color="inherit" /> : undefined}
      >
        {submitLabel}
      </Button>
    </Box>
  );
}
