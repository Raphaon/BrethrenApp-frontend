import { Box, Typography, Button } from '@mui/material';
import { AlertTriangle } from 'lucide-react';

interface ErrorStateProps {
  message?: string;
  onRetry?: () => void;
}

export function ErrorState({ message = 'Une erreur est survenue.', onRetry }: ErrorStateProps) {
  return (
    <Box display="flex" flexDirection="column" alignItems="center" justifyContent="center" py={8} gap={2} textAlign="center">
      <Box sx={{ color: 'error.main' }}><AlertTriangle size={48} /></Box>
      <Box>
        <Typography variant="h6" fontWeight={600} color="error">Erreur</Typography>
        <Typography variant="body2" color="text.secondary" mt={0.5}>{message}</Typography>
      </Box>
      {onRetry && (
        <Button variant="outlined" color="primary" onClick={onRetry}>Réessayer</Button>
      )}
    </Box>
  );
}
