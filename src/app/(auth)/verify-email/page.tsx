'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { Box, Button, CircularProgress, Paper, Typography } from '@mui/material';
import { CheckCircle, XCircle } from 'lucide-react';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';

function VerifyEmailContent() {
  const params = useSearchParams();
  const router = useRouter();
  const token = params.get('token');
  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');

  useEffect(() => {
    if (!token) { setStatus('error'); return; }
    api.post(E.auth.verifyEmail, { token })
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'));
  }, [token]);

  return (
    <Box minHeight="100vh" display="flex" alignItems="center" justifyContent="center" bgcolor="background.default">
      <Paper elevation={3} sx={{ p: 5, maxWidth: 420, width: '100%', textAlign: 'center', borderRadius: 3 }}>
        {status === 'loading' && (
          <>
            <CircularProgress size={48} sx={{ mb: 3 }} />
            <Typography variant="h6">Vérification en cours…</Typography>
          </>
        )}
        {status === 'success' && (
          <>
            <CheckCircle size={48} color="#2e7d32" style={{ marginBottom: 16 }} />
            <Typography variant="h5" fontWeight={700} gutterBottom>Email vérifié !</Typography>
            <Typography color="text.secondary" mb={3}>
              Votre adresse email a été confirmée. Vous pouvez accéder à votre espace.
            </Typography>
            <Button variant="contained" fullWidth onClick={() => router.push('/dashboard')}>
              Aller au tableau de bord
            </Button>
          </>
        )}
        {status === 'error' && (
          <>
            <XCircle size={48} color="#c62828" style={{ marginBottom: 16 }} />
            <Typography variant="h5" fontWeight={700} gutterBottom>Lien invalide</Typography>
            <Typography color="text.secondary" mb={3}>
              Ce lien de vérification est invalide ou a expiré. Demandez un nouvel email de vérification depuis votre profil.
            </Typography>
            <Button variant="outlined" fullWidth onClick={() => router.push('/dashboard')}>
              Retour au tableau de bord
            </Button>
          </>
        )}
      </Paper>
    </Box>
  );
}

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <Box minHeight="100vh" display="flex" alignItems="center" justifyContent="center" bgcolor="background.default">
          <CircularProgress size={48} />
        </Box>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}
