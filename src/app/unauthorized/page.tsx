import { Box, Typography, Button } from '@mui/material';
import { ShieldOff } from 'lucide-react';
import Link from 'next/link';

export default function UnauthorizedPage() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, textAlign: 'center', p: 3 }}>
      <Box sx={{ color: 'warning.main' }}><ShieldOff size={56} /></Box>
      <Typography variant="h5" fontWeight={700}>Accès refusé</Typography>
      <Typography variant="body2" color="text.secondary" maxWidth={400}>
        Vous n&apos;avez pas les permissions nécessaires pour accéder à cette ressource.
      </Typography>
      <Button component={Link} href="/dashboard" variant="contained" sx={{ mt: 1 }}>
        Retour au tableau de bord
      </Button>
    </Box>
  );
}
