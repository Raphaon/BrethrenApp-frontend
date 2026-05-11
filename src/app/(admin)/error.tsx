'use client';

import { Box, Button, Typography } from '@mui/material';
import { AlertTriangle } from 'lucide-react';

export default function AdminError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: 400,
        gap: 2,
        textAlign: 'center',
        p: 4,
      }}
    >
      <Box sx={{ color: 'error.main' }}>
        <AlertTriangle size={48} />
      </Box>
      <Typography variant="h6" fontWeight={700} color="error">
        Une erreur est survenue
      </Typography>
      <Typography variant="body2" color="text.secondary" maxWidth={480}>
        {error.message || 'Impossible de charger cette page. Réessayez ou contactez le support.'}
      </Typography>
      <Button variant="contained" size="small" onClick={reset} sx={{ mt: 1 }}>
        Réessayer
      </Button>
    </Box>
  );
}
