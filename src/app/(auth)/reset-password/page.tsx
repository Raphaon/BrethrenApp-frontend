import { Suspense } from 'react';
import { ResetPasswordForm } from '@/features/auth/components/ResetPasswordForm';
import { Box, Paper, Typography, Link as MuiLink } from '@mui/material';
import Link from 'next/link';

export default function ResetPasswordPage() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: 'background.default', p: 2 }}>
      <Paper elevation={0} sx={{ p: 4, width: '100%', maxWidth: 420, border: '1px solid', borderColor: 'divider' }}>
        <Typography variant="h5" fontWeight={700} mb={0.5}>Nouveau mot de passe</Typography>
        <Typography variant="body2" color="text.secondary" mb={3}>
          Choisissez un mot de passe sécurisé.
        </Typography>
        <Suspense fallback={null}>
          <ResetPasswordForm />
        </Suspense>
        <Box mt={2} textAlign="center">
          <MuiLink component={Link} href="/login" variant="body2">← Retour à la connexion</MuiLink>
        </Box>
      </Paper>
    </Box>
  );
}
