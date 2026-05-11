'use client';

import { useState, useRef } from 'react';
import {
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, Box, Typography, Alert, LinearProgress, List, ListItem, ListItemText,
} from '@mui/material';
import { Upload } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';

interface Props { open: boolean; onClose: () => void }

function parseCsvToRows(text: string): Record<string, string>[] {
  const lines = text.trim().split('\n');
  if (lines.length < 2) return [];
  const headers = lines[0].split(',').map((h) => h.trim().replace(/^"|"$/g, ''));
  return lines.slice(1).map((line) => {
    // Safari-compatible CSV parser (no lookbehind assertions)
    const values: string[] = [];
    let cur = '';
    let inQuotes = false;
    for (let ci = 0; ci < line.length; ci++) {
      const ch = line[ci];
      if (ch === '"') { inQuotes = !inQuotes; }
      else if (ch === ',' && !inQuotes) { values.push(cur); cur = ''; }
      else { cur += ch; }
    }
    values.push(cur);
    const row: Record<string, string> = {};
    headers.forEach((h, i) => {
      row[h] = (values[i] ?? '').trim().replace(/^"|"$/g, '');
    });
    return row;
  });
}

function mapRow(row: Record<string, string>) {
  return {
    firstName: row['prenom'] ?? row['firstName'] ?? row['Prénom'] ?? '',
    lastName: row['nom'] ?? row['lastName'] ?? row['Nom'] ?? '',
    gender: (row['genre'] ?? row['gender'] ?? '').toUpperCase() === 'F' ? 'FEMALE' : 'MALE',
    assemblyId: row['assemblyId'] ?? row['assemblee_id'] ?? '',
    phone: row['telephone'] ?? row['phone'] ?? undefined,
    email: row['email'] ?? undefined,
    address: row['adresse'] ?? row['address'] ?? undefined,
    birthDate: row['date_naissance'] ?? row['birthDate'] ?? undefined,
    profession: row['profession'] ?? undefined,
  };
}

interface ImportResult { ok: number; errors: { row: number; message: string }[] }

export function MembersImportDialog({ open, onClose }: Props) {
  const qc = useQueryClient();
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<Record<string, string>[]>([]);
  const [fileName, setFileName] = useState('');
  const [result, setResult] = useState<ImportResult | null>(null);

  const importMutation = useMutation({
    mutationFn: (rows: unknown[]) =>
      api.post<{ data: ImportResult }>(E.members.import, { rows }).then((r) => r.data.data),
    onSuccess: (data) => {
      setResult(data);
      void qc.invalidateQueries({ queryKey: queryKeys.members.list({}) });
    },
  });

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);
    setResult(null);
    const reader = new FileReader();
    reader.onload = (evt) => {
      const text = evt.target?.result as string;
      setPreview(parseCsvToRows(text));
    };
    reader.readAsText(file, 'UTF-8');
  };

  const handleImport = () => {
    const rows = preview.map(mapRow).filter((r) => r.firstName && r.lastName && r.assemblyId);
    importMutation.mutate(rows);
  };

  const handleClose = () => {
    setPreview([]);
    setFileName('');
    setResult(null);
    if (fileRef.current) fileRef.current.value = '';
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth>
      <DialogTitle>Importer des membres via CSV</DialogTitle>
      <DialogContent>
        <Box display="flex" flexDirection="column" gap={2} sx={{ mt: 1 }}>
          <Alert severity="info">
            Colonnes attendues : <strong>prenom, nom, genre (M/F), assemblyId, telephone, email, adresse, date_naissance, profession</strong>
          </Alert>

          <Button
            variant="outlined"
            startIcon={<Upload size={16} />}
            onClick={() => fileRef.current?.click()}
            sx={{ alignSelf: 'flex-start' }}
          >
            {fileName || 'Choisir un fichier CSV'}
          </Button>
          <input ref={fileRef} type="file" accept=".csv,text/csv" hidden onChange={handleFile} />

          {preview.length > 0 && !result && (
            <Box>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                {preview.length} ligne(s) détectée(s)
              </Typography>
              <Box sx={{ maxHeight: 200, overflowY: 'auto', border: '1px solid', borderColor: 'divider', borderRadius: 1, p: 1 }}>
                {preview.slice(0, 5).map((row, i) => (
                  <Typography key={i} variant="caption" display="block" fontFamily="monospace">
                    {row['prenom'] ?? row['firstName']} {row['nom'] ?? row['lastName']} — {row['assemblyId']}
                  </Typography>
                ))}
                {preview.length > 5 && <Typography variant="caption" color="text.secondary">…et {preview.length - 5} de plus</Typography>}
              </Box>
            </Box>
          )}

          {importMutation.isPending && <LinearProgress />}

          {result && (
            <Box>
              <Alert severity={result.errors.length > 0 ? 'warning' : 'success'}>
                {result.ok} membre(s) importé(s)
                {result.errors.length > 0 && ` — ${result.errors.length} erreur(s)`}
              </Alert>
              {result.errors.length > 0 && (
                <List dense>
                  {result.errors.map((e) => (
                    <ListItem key={e.row}>
                      <ListItemText primary={`Ligne ${e.row} : ${e.message}`} />
                    </ListItem>
                  ))}
                </List>
              )}
            </Box>
          )}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose}>Fermer</Button>
        {preview.length > 0 && !result && (
          <Button variant="contained" onClick={handleImport} disabled={importMutation.isPending}>
            {importMutation.isPending ? 'Import en cours...' : `Importer ${preview.length} ligne(s)`}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}
