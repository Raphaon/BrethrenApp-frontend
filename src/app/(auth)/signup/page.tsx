import { SignupForm } from '@/features/auth/components/SignupForm';
import { Avatar, Box, Paper, Typography } from '@mui/material';

export default function SignupPage() {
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
      <Paper elevation={0} sx={{ p: 4, width: '100%', maxWidth: 720, border: '1px solid', borderColor: 'divider' }}>
        <Box textAlign="center" mb={3}>
          <Avatar sx={{ bgcolor: 'primary.main', width: 52, height: 52, mx: 'auto', mb: 1.5, fontSize: 20, fontWeight: 700 }}>
            M
          </Avatar>
          <Typography variant="h5" fontWeight={700}>
            Créer votre organisation
          </Typography>
          <Typography variant="body2" color="text.secondary" mt={0.5}>
            Votre espace, votre première assemblée et votre compte principal seront créés ensemble.
          </Typography>
        </Box>
        <SignupForm />
      </Paper>
    </Box>
  );
}
