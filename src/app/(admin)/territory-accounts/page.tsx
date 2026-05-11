'use client';

import { useState } from 'react';
import { Box, Button, CircularProgress } from '@mui/material';
import { Plus } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { ErrorState } from '@/components/ui/ErrorState';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { useTerritoryAccounts, TerritoryAccount } from '@/features/territory-accounts/hooks/useTerritoryAccounts';
import { TerritoryAccountForm } from '@/features/territory-accounts/components/TerritoryAccountForm';
import { TerritoryAccountsTable } from '@/features/territory-accounts/components/TerritoryAccountsTable';
import { useAuthStore } from '@/store/authStore';

export default function TerritoryAccountsPage() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState<TerritoryAccount | null>(null);
  const { data, isLoading, isError, refetch } = useTerritoryAccounts();
  const canWrite = useAuthStore((s) => s.hasPermission('TERRITORY_ACCOUNTS_WRITE'));

  const handleEdit = (account: TerritoryAccount) => {
    setEditing(account);
    setDrawerOpen(true);
  };

  const handleClose = () => {
    setDrawerOpen(false);
    setEditing(null);
  };

  if (isLoading) return <Box display="flex" justifyContent="center" py={8}><CircularProgress /></Box>;
  if (isError) return <ErrorState onRetry={refetch} />;

  const accounts = data?.data ?? [];

  return (
    <>
      <PageHeader
        title="Comptes territoire"
        subtitle="Gestion des comptes financiers par territoire"
        actions={
          <PermissionGuard require="TERRITORY_ACCOUNTS_WRITE">
            <Button variant="contained" size="small" startIcon={<Plus size={14} />} onClick={() => setDrawerOpen(true)}>
              Nouveau compte
            </Button>
          </PermissionGuard>
        }
      />
      <SectionCard>
        <TerritoryAccountsTable accounts={accounts} onEdit={handleEdit} canWrite={canWrite} />
      </SectionCard>
      <FormDrawer
        open={drawerOpen}
        onClose={handleClose}
        title={editing ? 'Modifier le compte' : 'Nouveau compte'}
      >
        <TerritoryAccountForm account={editing ?? undefined} onSuccess={handleClose} onCancel={handleClose} />
      </FormDrawer>
    </>
  );
}
