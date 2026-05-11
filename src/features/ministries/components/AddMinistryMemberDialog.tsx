'use client';

import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Box } from '@mui/material';
import { RHFTextField } from '@/components/forms/RHFTextField';
import { RHFSelectField } from '@/components/forms/RHFSelectField';
import { RHFEntitySelect } from '@/components/forms/RHFEntitySelect';
import { useAddMinistryMember } from '../hooks/useAddMinistryMember';
import { MinistryMemberRole } from '@/types/enums';
import { useMembersForSelect } from '@/hooks/select/useMembersForSelect';

const schema = z.object({
  memberId: z.string().uuid('ID membre requis'),
  role: z.nativeEnum(MinistryMemberRole),
  joinedAt: z.string().optional(),
});

interface Props { ministryId: string; assemblyId?: string | null; open: boolean; onClose: () => void }

export function AddMinistryMemberDialog({ ministryId, assemblyId, open, onClose }: Props) {
  const add = useAddMinistryMember(ministryId);
  const { data: members = [], isLoading: membersLoading } = useMembersForSelect(assemblyId);
  const methods = useForm({
    resolver: zodResolver(schema),
    defaultValues: { memberId: '', role: MinistryMemberRole.MEMBER, joinedAt: new Date().toISOString().split('T')[0] },
  });

  const onSubmit = async (data: unknown) => {
    await add.mutateAsync(data as Parameters<typeof add.mutateAsync>[0]);
    methods.reset();
    onClose();
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xs" fullWidth>
      <DialogTitle>Ajouter un membre</DialogTitle>
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)} noValidate>
          <DialogContent>
            <Box display="flex" flexDirection="column" gap={2}>
              <RHFEntitySelect
                name="memberId"
                label="Membre"
                options={members}
                loading={membersLoading}
                placeholder="Rechercher par nom ou matricule"
              />
              <RHFSelectField name="role" label="Rôle" options={Object.values(MinistryMemberRole).map((v) => ({ value: v, label: v }))} />
              <RHFTextField name="joinedAt" label="Date d'adhésion" type="date" />
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={onClose}>Annuler</Button>
            <Button type="submit" variant="contained" disabled={add.isPending}>Ajouter</Button>
          </DialogActions>
        </form>
      </FormProvider>
    </Dialog>
  );
}
