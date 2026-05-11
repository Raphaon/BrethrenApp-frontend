'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Box, Tabs, Tab, Avatar, Typography, Chip, Button } from '@mui/material';
import { Pencil, UserX } from 'lucide-react';
import { useMember } from '@/features/members/hooks/useMember';
import { useDeleteMember } from '@/features/members/hooks/useDeleteMember';
import { SectionCard } from '@/components/ui/SectionCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { CopyableText } from '@/components/ui/CopyableText';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { PageHeader } from '@/components/ui/PageHeader';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { ErrorState } from '@/components/ui/ErrorState';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { MemberForm } from '@/features/members/components/MemberForm';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { MemberInfoTab } from '@/features/members/components/MemberInfoTab';
import { MemberMinistriesTab } from '@/features/members/components/MemberMinistriesTab';
import { MemberHistoryTab } from '@/features/members/components/MemberHistoryTab';
import { MemberTransfersTab } from '@/features/members/components/MemberTransfersTab';

export default function MemberDetailPage() {
  const { id = '' } = useParams<{ id: string }>() ?? {};
  const router = useRouter();
  const [tab, setTab] = useState(0);
  const [editOpen, setEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const { data: member, isLoading, isError, refetch } = useMember(id);
  const deleteMember = useDeleteMember();

  if (isLoading) return <TableSkeleton rows={8} columns={2} />;
  if (isError || !member) return <ErrorState onRetry={refetch} />;

  const handleDelete = async () => {
    await deleteMember.mutateAsync(id);
    router.push('/members');
  };

  return (
    <>
      <PageHeader
        title={`${member.firstName} ${member.lastName}`}
        subtitle={member.assembly.name}
        actions={
          <Box display="flex" gap={1}>
            <PermissionGuard require="MEMBERS_WRITE">
              <Button startIcon={<Pencil size={16} />} variant="outlined" onClick={() => setEditOpen(true)}>
                Modifier
              </Button>
            </PermissionGuard>
            <PermissionGuard require="MEMBERS_DELETE">
              <Button
                startIcon={<UserX size={16} />}
                variant="outlined"
                color="error"
                onClick={() => setDeleteOpen(true)}
              >
                Désactiver
              </Button>
            </PermissionGuard>
          </Box>
        }
      />

      <SectionCard title="" subtitle="">
        <Box display="flex" alignItems="center" gap={2} mb={2}>
          <Avatar
            src={member.photo ?? undefined}
            sx={{ width: 64, height: 64, fontSize: 24, bgcolor: 'primary.main' }}
          >
            {member.firstName[0]}
            {member.lastName[0]}
          </Avatar>
          <Box>
            <Typography variant="h6" fontWeight={700}>
              {member.firstName} {member.lastName}
            </Typography>
            <Box display="flex" gap={1} mt={0.5} flexWrap="wrap">
              <CopyableText text={member.matricule} />
              <StatusBadge status={member.status} />
              <Chip label={member.gender === 'MALE' ? 'Homme' : 'Femme'} size="small" />
            </Box>
          </Box>
        </Box>
      </SectionCard>

      <Box sx={{ borderBottom: 1, borderColor: 'divider', mt: 2 }}>
        <Tabs value={tab} onChange={(_, value) => setTab(value)}>
          <Tab label="Informations" />
          <Tab label="Ministères" />
          <Tab label="Historique" />
          <Tab label="Transferts" />
        </Tabs>
      </Box>

      <Box mt={2}>
        {tab === 0 && (
          <SectionCard>
            <MemberInfoTab member={member} />
          </SectionCard>
        )}
        {tab === 1 && (
          <SectionCard>
            <MemberMinistriesTab member={member} />
          </SectionCard>
        )}
        {tab === 2 && (
          <SectionCard>
            <MemberHistoryTab memberId={id} />
          </SectionCard>
        )}
        {tab === 3 && (
          <SectionCard>
            <MemberTransfersTab memberId={id} />
          </SectionCard>
        )}
      </Box>

      <FormDrawer open={editOpen} onClose={() => setEditOpen(false)} title="Modifier le membre">
        <MemberForm member={member} onSuccess={() => setEditOpen(false)} onCancel={() => setEditOpen(false)} />
      </FormDrawer>

      <ConfirmDialog
        open={deleteOpen}
        title="Désactiver ce membre ?"
        message="Le membre sera marqué comme inactif. Cette action peut être annulée en modifiant son statut."
        confirmLabel="Désactiver"
        danger
        onConfirm={handleDelete}
        onClose={() => setDeleteOpen(false)}
      />
    </>
  );
}
