'use client';

import { useEffect } from 'react';
import * as Sentry from '@sentry/nextjs';
import { Box, Typography, Button, Paper } from '@mui/material';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Capture l'erreur dans Sentry avec le digest Next.js pour corrélation
    Sentry.captureException(error, {
      extra: { digest: error.digest },
      tags:  { layer: 'nextjs-error-boundary' },
    });
  }, [error]);

  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 3,
      }}
    >
      <Paper
        elevation={0}
        sx={{ p: 4, maxWidth: 480, textAlign: 'center', border: '1px solid', borderColor: 'error.light', borderRadius: 3 }}
      >
        <Box sx={{ color: 'error.main', mb: 2 }}>
          <AlertTriangle size={52} />
        </Box>
        <Typography variant="h5" fontWeight={700} color="error" gutterBottom>
          Une erreur est survenue
        </Typography>
        <Typography variant="body2" color="text.secondary" maxWidth={400} mb={2}>
          {error.message || 'Erreur inattendue — notre équipe a été notifiée.'}
        </Typography>
        {error.digest && (
          <Typography variant="caption" color="text.disabled" display="block" mb={2}>
            Référence : {error.digest}
          </Typography>
        )}
        <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', mt: 1 }}>
          <Button variant="contained" startIcon={<RefreshCw size={16} />} onClick={reset}>
            Réessayer
          </Button>
          <Button variant="outlined" onClick={() => (window.location.href = '/')}>
            Accueil
          </Button>
        </Box>
      </Paper>
    </Box>
  );
}
