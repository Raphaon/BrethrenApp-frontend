'use client';

import { useRef, useState } from 'react';
import {
  Alert, Box, Button, CircularProgress, Divider, Grid, Stack, Tab, Tabs, Typography,
} from '@mui/material';
import { Download, FileSpreadsheet, Upload, Users } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';

function ExportSection() {
  const [loading, setLoading] = useState<string | null>(null);

  const downloadFile = async (url: string, filename: string, mimeType: string) => {
    setLoading(filename);
    try {
      const res = await api.get(url, { responseType: 'blob' });
      const blob = new Blob([res.data as BlobPart], { type: mimeType });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = filename;
      link.click();
      URL.revokeObjectURL(link.href);
    } finally {
      setLoading(null);
    }
  };

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="subtitle1" fontWeight={700} mb={1}>Membres</Typography>
        <Stack direction="row" spacing={1.5} flexWrap="wrap">
          <Button
            variant="outlined"
            startIcon={loading === 'membres.csv' ? <CircularProgress size={14} /> : <Download size={16} />}
            disabled={!!loading}
            onClick={() => downloadFile(E.members.export, 'membres.csv', 'text/csv;charset=utf-8')}
          >
            Exporter CSV
          </Button>
          <Button
            variant="outlined"
            color="success"
            startIcon={loading === 'membres.xlsx' ? <CircularProgress size={14} /> : <FileSpreadsheet size={16} />}
            disabled={!!loading}
            onClick={() => downloadFile(E.members.exportExcel, 'membres.xlsx', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet')}
          >
            Exporter Excel
          </Button>
        </Stack>
      </Box>

      <Divider />

      <Box>
        <Typography variant="subtitle1" fontWeight={700} mb={0.5}>Autres exports</Typography>
        <Typography variant="body2" color="text.secondary">
          Les exports de donations, présences et événements seront disponibles dans la prochaine version.
        </Typography>
      </Box>
    </Stack>
  );
}

interface ImportResult { ok: number; errors: { row: number; message: string }[] }

function ImportSection() {
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);

  const importMutation = useMutation({
    mutationFn: async () => {
      if (!file) throw new Error('Aucun fichier');
      const text = await file.text();
      const lines = text.split('\n').filter((l) => l.trim());
      const headers = lines[0].split(',').map((h) => h.trim().replace(/^\uFEFF/, ''));
      const rows = lines.slice(1).map((line) => {
        const vals = line.split(',');
        return Object.fromEntries(headers.map((h, i) => [h, vals[i]?.trim() ?? '']));
      });
      const res = await api.post<{ data: ImportResult }>(E.members.import, { rows });
      return res.data.data;
    },
    onSuccess: (data) => setResult(data),
  });

  return (
    <Stack spacing={3}>
      <Box>
        <Typography variant="subtitle1" fontWeight={700} mb={1}>Importer des membres depuis CSV</Typography>
        <Typography variant="body2" color="text.secondary" mb={2}>
          Le fichier CSV doit avoir les colonnes : <strong>firstName, lastName, gender, assemblyId</strong> (au minimum).
          Téléchargez le modèle pour avoir le bon format.
        </Typography>
        <Button
          variant="text" size="small" startIcon={<Download size={14} />}
          onClick={() => {
            const model = 'firstName,lastName,gender,phone,email,assemblyId\nJean,Dupont,MALE,+237600000000,jean@ex.com,<uuid-assemblée>';
            const blob = new Blob([model], { type: 'text/csv' });
            const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'modele-membres.csv'; a.click();
          }}
        >
          Télécharger le modèle CSV
        </Button>
      </Box>

      <Stack direction="row" spacing={2} alignItems="center">
        <input ref={fileRef} type="file" accept=".csv" style={{ display: 'none' }} onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
        <Button variant="outlined" startIcon={<Upload size={16} />} onClick={() => fileRef.current?.click()}>
          Choisir un fichier CSV
        </Button>
        {file && <Typography variant="body2">{file.name}</Typography>}
      </Stack>

      <Button
        variant="contained"
        disabled={!file || importMutation.isPending}
        onClick={() => importMutation.mutate()}
        startIcon={importMutation.isPending ? <CircularProgress size={14} /> : <Users size={16} />}
        sx={{ alignSelf: 'flex-start' }}
      >
        Importer les membres
      </Button>

      {result && (
        <Stack spacing={1}>
          <Alert severity={result.errors.length > 0 ? 'warning' : 'success'}>
            {result.ok} membre(s) importé(s) avec succès.
            {result.errors.length > 0 && ` ${result.errors.length} erreur(s).`}
          </Alert>
          {result.errors.map((e) => (
            <Alert key={e.row} severity="error" sx={{ py: 0.5 }}>Ligne {e.row} : {e.message}</Alert>
          ))}
        </Stack>
      )}
    </Stack>
  );
}

export default function ImportExportPage() {
  const [tab, setTab] = useState(0);

  return (
    <Box>
      <PageHeader
        title="Import / Export"
        subtitle="Importez vos données depuis Excel/CSV ou exportez-les pour les analyser"
      />

      <SectionCard>
        <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 3 }}>
          <Tab icon={<Download size={16} />} iconPosition="start" label="Exporter" />
          <Tab icon={<Upload size={16} />} iconPosition="start" label="Importer" />
        </Tabs>

        {tab === 0 && <ExportSection />}
        {tab === 1 && <ImportSection />}
      </SectionCard>
    </Box>
  );
}
