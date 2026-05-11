'use client';

import { useState } from 'react';
import {
  Box, Switch, FormControlLabel, MenuItem, Select, FormControl, InputLabel,
  Typography, Button, Divider, Alert,
} from '@mui/material';
import { useUpdateMinistrySettings, MinistrySettings } from '../hooks/useUpdateMinistrySettings';

type JoinMode = 'FREE' | 'APPROVAL' | 'INVITE_ONLY';

const JOIN_MODE_LABELS: Record<JoinMode, string> = {
  FREE: 'Libre (tout le monde peut rejoindre)',
  APPROVAL: 'Sur approbation',
  INVITE_ONLY: 'Sur invitation uniquement',
};

interface Ministry {
  id: string;
  chatEnabled: boolean;
  memberListVisible: boolean;
  joinMode: JoinMode;
  isPrivate: boolean;
}

interface Props {
  ministry: Ministry;
}

export function MinistrySettingsTab({ ministry }: Props) {
  const [settings, setSettings] = useState<MinistrySettings>({
    chatEnabled: ministry.chatEnabled,
    memberListVisible: ministry.memberListVisible,
    joinMode: ministry.joinMode,
    isPrivate: ministry.isPrivate,
  });
  const [saved, setSaved] = useState(false);
  const update = useUpdateMinistrySettings(ministry.id);

  const handleSave = async () => {
    await update.mutateAsync(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <Box maxWidth={480}>
      <Typography variant="subtitle2" gutterBottom>Confidentialité</Typography>
      <FormControlLabel
        control={
          <Switch
            checked={settings.isPrivate ?? false}
            onChange={(e) => setSettings((s) => ({ ...s, isPrivate: e.target.checked }))}
          />
        }
        label="Groupe privé (non visible dans la liste publique)"
      />
      <Box mt={2}>
        <FormControl fullWidth size="small">
          <InputLabel>Mode d&apos;adhésion</InputLabel>
          <Select
            value={settings.joinMode ?? 'FREE'}
            label="Mode d'adhésion"
            onChange={(e) => setSettings((s) => ({ ...s, joinMode: e.target.value as JoinMode }))}
          >
            {(Object.keys(JOIN_MODE_LABELS) as JoinMode[]).map((mode) => (
              <MenuItem key={mode} value={mode}>{JOIN_MODE_LABELS[mode]}</MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      <Divider sx={{ my: 3 }} />
      <Typography variant="subtitle2" gutterBottom>Fonctionnalités</Typography>
      <FormControlLabel
        control={
          <Switch
            checked={settings.chatEnabled ?? false}
            onChange={(e) => setSettings((s) => ({ ...s, chatEnabled: e.target.checked }))}
          />
        }
        label="Activer le chat de groupe"
      />
      <br />
      <FormControlLabel
        control={
          <Switch
            checked={settings.memberListVisible ?? true}
            onChange={(e) => setSettings((s) => ({ ...s, memberListVisible: e.target.checked }))}
          />
        }
        label="Liste des membres visible par tous les membres"
      />

      <Box mt={3} display="flex" gap={1} alignItems="center">
        <Button variant="contained" onClick={handleSave} disabled={update.isPending}>
          Enregistrer
        </Button>
        {saved && <Alert severity="success" sx={{ py: 0 }}>Paramètres enregistrés</Alert>}
      </Box>
    </Box>
  );
}
