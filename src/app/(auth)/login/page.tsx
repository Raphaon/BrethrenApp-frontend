import { Suspense } from 'react';
import { LoginForm } from '@/features/auth/components/LoginForm';
import { Box, Paper, Typography, Avatar } from '@mui/material';
import { Church } from 'lucide-react';

export default function LoginPage() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        bgcolor: 'background.default',
        p: 2,
      }}
    >
      <Paper elevation={0} sx={{ p: 4, width: '100%', maxWidth: 420, border: '1px solid', borderColor: 'divider' }}>
        <Box textAlign="center" mb={3}>
          <Avatar sx={{ bgcolor: 'primary.main', width: 52, height: 52, mx: 'auto', mb: 1.5 }}>
            <Church size={24} />
          </Avatar>
          <Typography variant="h5" fontWeight={700}>BrethrenApp</Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Connectez-vous à votre espace de gestion
          </Typography>
        </Box>
        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>
      </Paper>
    </Box>
  );
}
