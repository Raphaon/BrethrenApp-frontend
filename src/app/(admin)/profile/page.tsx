'use client';

import { Grid } from '@mui/material';
import { useAuthStore } from '@/store/authStore';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { ProfileForm } from '@/features/profile/components/ProfileForm';
import { ChangePasswordForm } from '@/features/profile/components/ChangePasswordForm';

export default function ProfilePage() {
  const { user } = useAuthStore();

  return (
    <>
      <PageHeader title="Mon profil" subtitle={`${user?.email}`} />
      <Grid container spacing={2}>
        <Grid item xs={12} md={6}>
          <SectionCard title="Informations personnelles">
            <ProfileForm />
          </SectionCard>
        </Grid>
        <Grid item xs={12} md={6}>
          <SectionCard title="Changer de mot de passe">
            <ChangePasswordForm />
          </SectionCard>
        </Grid>
      </Grid>
    </>
  );
}
