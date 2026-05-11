import { Box, Typography, Button } from '@mui/material';
import Link from 'next/link';

export default function NotFound() {
  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2, textAlign: 'center', p: 3 }}>
      <Typography variant="h1" fontWeight={700} color="primary.main">404</Typography>
      <Typography variant="h5" fontWeight={700}>Page introuvable</Typography>
      <Typography variant="body2" color="text.secondary">La page que vous cherchez n&apos;existe pas ou a été déplacée.</Typography>
      <Button component={Link} href="/dashboard" variant="contained" sx={{ mt: 1 }}>Retour au tableau de bord</Button>
    </Box>
  );
}
