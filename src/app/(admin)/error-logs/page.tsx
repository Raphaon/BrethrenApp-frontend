'use client';

import { useState, useCallback } from 'react';
import {
  Box, Chip, Typography, Tooltip, IconButton,
  Dialog, DialogTitle, DialogContent, DialogActions,
  Button, TextField, Stack, Alert, CircularProgress,
} from '@mui/material';
import { DataGrid, GridColDef, GridRenderCellParams } from '@mui/x-data-grid';
import { CheckCircle, Trash2, RefreshCw, Eye, BarChart2 } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageHeader }       from '@/components/ui/PageHeader';
import { SectionCard }      from '@/components/ui/SectionCard';
import { DataTableToolbar } from '@/components/ui/DataTableToolbar';
import { TableSkeleton }    from '@/components/ui/TableSkeleton';
import { ErrorState }       from '@/components/ui/ErrorState';
import api from '@/lib/api/client';
import { queryKeys } from '@/lib/api/queryKeys';
import { enqueueSnackbar } from 'notistack';

// ─── Types ────────────────────────────────────────────────────────────────────
interface ErrorLogItem {
  id:          string;
  requestId:   string | null;
  severity:    'WARNING' | 'ERROR' | 'CRITICAL';
  method:      string | null;
  path:        string | null;
  statusCode:  number | null;
  errorType:   string | null;
  message:     string;
  stack:       string | null;
  code:        string | null;
  userId:      string | null;
  userEmail:   string | null;
  tenantId:    string | null;
  ip:          string | null;
  requestBody: unknown;
  resolved:    boolean;
  resolvedAt:  string | null;
  notes:       string | null;
  createdAt:   string;
}

interface StatsData {
  total: number;
  last24h: number;
  last7d: number;
  bySeverity: { severity: string; count: number }[];
  byStatusCode: { statusCode: number; count: number }[];
  topPaths: { path: string; count: number }[];
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
const SEVERITY_COLOR: Record<string, 'default' | 'warning' | 'error'> = {
  WARNING:  'warning',
  ERROR:    'error',
  CRITICAL: 'error',
};
const SEVERITY_LABEL: Record<string, string> = {
  WARNING:  'Avertissement',
  ERROR:    'Erreur',
  CRITICAL: 'Critique',
};

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function ErrorLogsPage() {
  const qc = useQueryClient();
  const [search, setSearch]           = useState('');
  const [severityFilter, setSeverity] = useState<string>('');
  const [resolvedFilter, setResolved] = useState<string>('');
  const [page, setPage]               = useState(0);
  const [selected, setSelected]       = useState<ErrorLogItem | null>(null);
  const [resolveNotes, setResolveNotes] = useState('');
  const [showStats, setShowStats]     = useState(false);

  // ── Fetch liste ──────────────────────────────────────────────────────────
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.errorLogs.list({ page, search, severityFilter, resolvedFilter }),
    queryFn: async () => {
      const params: Record<string, string> = {
        page:  String(page + 1),
        limit: '50',
      };
      if (search)         params.search   = search;
      if (severityFilter) params.severity = severityFilter;
      if (resolvedFilter) params.resolved = resolvedFilter;
      const res = await api.get('/error-logs', { params });
      return res.data.data as { items: ErrorLogItem[]; pagination: { total: number } };
    },
  });

  // ── Fetch stats ───────────────────────────────────────────────────────────
  const { data: stats } = useQuery({
    queryKey: queryKeys.errorLogs.stats,
    queryFn: async () => {
      const res = await api.get('/error-logs/stats');
      return res.data.data as StatsData;
    },
    enabled: showStats,
  });

  // ── Mutation : résoudre ───────────────────────────────────────────────────
  const resolveMut = useMutation({
    mutationFn: async ({ id, notes }: { id: string; notes?: string }) =>
      api.patch(`/error-logs/${id}/resolve`, { notes }),
    onSuccess: () => {
      enqueueSnackbar('Erreur marquée comme résolue', { variant: 'success' });
      setSelected(null);
      void qc.invalidateQueries({ queryKey: queryKeys.errorLogs.list() });
      void qc.invalidateQueries({ queryKey: queryKeys.errorLogs.stats });
    },
  });

  // ── Mutation : purger résolues ────────────────────────────────────────────
  const purgeMut = useMutation({
    mutationFn: () => api.delete('/error-logs/resolved'),
    onSuccess: (res) => {
      const count = (res.data.data as { deleted: number }).deleted;
      enqueueSnackbar(`${count} erreur(s) résolue(s) supprimée(s)`, { variant: 'success' });
      void qc.invalidateQueries({ queryKey: queryKeys.errorLogs.list() });
      void qc.invalidateQueries({ queryKey: queryKeys.errorLogs.stats });
    },
  });

  const columns: GridColDef[] = [
    {
      field: 'severity', headerName: 'Sévérité', width: 130,
      renderCell: ({ value }: GridRenderCellParams) => (
        <Chip
          label={SEVERITY_LABEL[value as string] ?? value as string}
          color={SEVERITY_COLOR[value as string] ?? 'default'}
          size="small"
          variant={value === 'CRITICAL' ? 'filled' : 'outlined'}
        />
      ),
    },
    {
      field: 'statusCode', headerName: 'Status', width: 80,
      renderCell: ({ value }: GridRenderCellParams) => (
        <Typography
          variant="body2"
          fontWeight={600}
          color={(value as number) >= 500 ? 'error.main' : 'warning.main'}
        >
          {value as number ?? '—'}
        </Typography>
      ),
    },
    {
      field: 'route', headerName: 'Route', width: 220,
      valueGetter: (_v: unknown, row: ErrorLogItem) =>
        row.method && row.path ? `${row.method} ${row.path}` : '—',
    },
    {
      field: 'message', headerName: 'Message', flex: 1,
      renderCell: ({ value }: GridRenderCellParams) => (
        <Tooltip title={value as string}>
          <Typography variant="body2" noWrap>{value as string}</Typography>
        </Tooltip>
      ),
    },
    {
      field: 'userEmail', headerName: 'Utilisateur', width: 200,
      renderCell: ({ value }: GridRenderCellParams) => (
        <Typography variant="body2" color={value ? 'text.primary' : 'text.disabled'}>
          {(value as string) ?? 'Non connecté'}
        </Typography>
      ),
    },
    {
      field: 'createdAt', headerName: 'Date', width: 160,
      valueFormatter: (value: string) =>
        format(new Date(value), 'dd MMM yyyy HH:mm', { locale: fr }),
    },
    {
      field: 'resolved', headerName: 'Statut', width: 100,
      renderCell: ({ value }: GridRenderCellParams) => (
        <Chip
          label={value ? 'Résolu' : 'Ouvert'}
          color={value ? 'success' : 'default'}
          size="small"
        />
      ),
    },
    {
      field: 'actions', headerName: '', width: 80, sortable: false,
      renderCell: ({ row }: GridRenderCellParams) => (
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          <Tooltip title="Voir les détails">
            <IconButton size="small" onClick={() => setSelected(row as ErrorLogItem)}>
              <Eye size={16} />
            </IconButton>
          </Tooltip>
          {!(row as ErrorLogItem).resolved && (
            <Tooltip title="Marquer résolu">
              <IconButton
                size="small"
                color="success"
                onClick={() => { setSelected(row as ErrorLogItem); }}
              >
                <CheckCircle size={16} />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      ),
    },
  ];

  return (
    <Box>
      <PageHeader
        title="Reporting des erreurs"
        subtitle="Erreurs capturées pendant les tests utilisateurs"
        actions={
          <Stack direction="row" gap={1}>
            <Button
              size="small"
              variant="outlined"
              startIcon={<BarChart2 size={16} />}
              onClick={() => setShowStats((s) => !s)}
            >
              {showStats ? 'Masquer stats' : 'Statistiques'}
            </Button>
            <Button
              size="small"
              variant="outlined"
              startIcon={<RefreshCw size={16} />}
              onClick={() => refetch()}
            >
              Actualiser
            </Button>
            <Button
              size="small"
              variant="outlined"
              color="error"
              startIcon={<Trash2 size={16} />}
              onClick={() => purgeMut.mutate()}
              disabled={purgeMut.isPending}
            >
              Purger résolues
            </Button>
          </Stack>
        }
      />

      {/* ── Statistiques ─────────────────────────────────────────────────── */}
      {showStats && stats && (
        <Stack direction="row" gap={2} mb={3} flexWrap="wrap">
          {[
            { label: 'Total', value: stats.total, color: '#6366f1' },
            { label: '24 dernières heures', value: stats.last24h, color: '#f59e0b' },
            { label: '7 derniers jours', value: stats.last7d, color: '#3b82f6' },
          ].map((s) => (
            <Box key={s.label} sx={{ minWidth: 160, flex: 1 }}>
              <SectionCard>
                <Typography variant="h4" fontWeight={800} color={s.color}>{s.value}</Typography>
                <Typography variant="caption" color="text.secondary">{s.label}</Typography>
              </SectionCard>
            </Box>
          ))}
          <Box sx={{ flex: 2 }}>
            <SectionCard>
            <Typography variant="subtitle2" mb={1}>Routes les plus touchées (7j)</Typography>
            {stats.topPaths.slice(0, 5).map((p) => (
              <Box key={p.path} sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Typography variant="caption" fontFamily="monospace">{p.path ?? '—'}</Typography>
                <Chip label={p.count} size="small" />
              </Box>
            ))}
          </SectionCard>
          </Box>
        </Stack>
      )}

      {/* ── Filtres ───────────────────────────────────────────────────────── */}
      <Box sx={{ mb: 2 }}>
        <SectionCard>
        <DataTableToolbar
          searchValue={search}
          onSearchChange={setSearch}
          searchPlaceholder="Rechercher par message, route, email, code..."
          filters={
            <Stack direction="row" gap={1} flexWrap="wrap">
              {(['', 'WARNING', 'ERROR', 'CRITICAL'] as const).map((s) => (
                <Chip
                  key={s || 'all'}
                  label={s ? SEVERITY_LABEL[s] : 'Tous'}
                  color={s ? SEVERITY_COLOR[s] : 'default'}
                  variant={severityFilter === s ? 'filled' : 'outlined'}
                  size="small"
                  onClick={() => setSeverity(s)}
                  sx={{ cursor: 'pointer' }}
                />
              ))}
              <Box sx={{ borderLeft: '1px solid', borderColor: 'divider', mx: 1 }} />
              {(['', 'false', 'true'] as const).map((r) => (
                <Chip
                  key={r || 'all-status'}
                  label={r === '' ? 'Tous statuts' : r === 'false' ? 'Ouvert' : 'Résolu'}
                  color={r === 'true' ? 'success' : 'default'}
                  variant={resolvedFilter === r ? 'filled' : 'outlined'}
                  size="small"
                  onClick={() => setResolved(r)}
                  sx={{ cursor: 'pointer' }}
                />
              ))}
            </Stack>
          }
        />
        </SectionCard>
      </Box>

      {/* ── Table ─────────────────────────────────────────────────────────── */}
      <SectionCard>
        {isLoading ? (
          <TableSkeleton rows={10} />
        ) : isError ? (
          <ErrorState message="Impossible de charger les erreurs" onRetry={() => refetch()} />
        ) : (
          <Box sx={{ height: 600 }}>
            <DataGrid
              rows={data?.items ?? []}
              columns={columns}
              rowCount={data?.pagination.total ?? 0}
              pageSizeOptions={[50]}
              paginationMode="server"
              paginationModel={{ page, pageSize: 50 }}
              onPaginationModelChange={({ page: p }) => setPage(p)}
              getRowId={(r) => r.id}
              density="compact"
              disableRowSelectionOnClick
              sx={{
                border: 'none',
                '& .MuiDataGrid-row:hover': { cursor: 'pointer' },
              }}
            />
          </Box>
        )}
      </SectionCard>

      {/* ── Dialog détail / résolution ─────────────────────────────────────── */}
      <Dialog
        open={!!selected}
        onClose={() => setSelected(null)}
        maxWidth="md"
        fullWidth
      >
        {selected && (
          <>
            <DialogTitle>
              <Stack direction="row" alignItems="center" gap={1}>
                <Chip
                  label={SEVERITY_LABEL[selected.severity]}
                  color={SEVERITY_COLOR[selected.severity]}
                  size="small"
                />
                <Typography fontWeight={700}>
                  {selected.method} {selected.path}
                </Typography>
                <Chip label={selected.statusCode ?? '?'} size="small" variant="outlined" />
              </Stack>
            </DialogTitle>
            <DialogContent dividers>
              <Stack gap={2}>
                {/* Infos de base */}
                <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
                  {(
                    [
                      ['Request ID',    selected.requestId ?? '—'],
                      ["Type d'erreur", selected.errorType ?? '—'],
                      ['Code applicatif', selected.code ?? '—'],
                      ['Utilisateur',   selected.userEmail ?? 'Non connecté'],
                      ['Tenant',        selected.tenantId ?? '—'],
                      ['IP',            selected.ip ?? '—'],
                      ['Date',          format(new Date(selected.createdAt), 'dd/MM/yyyy HH:mm:ss', { locale: fr })],
                      ['Résolu',        selected.resolved ? `Oui (${format(new Date(selected.resolvedAt!), 'dd/MM/yyyy', { locale: fr })})` : 'Non'],
                    ] satisfies [string, string][]
                  ).map((entry) => (
                    <Box key={entry[0]}>
                      <Typography variant="caption" color="text.secondary">{entry[0]}</Typography>
                      <Typography variant="body2" fontWeight={500}>{entry[1]}</Typography>
                    </Box>
                  ))}
                </Box>

                {/* Message */}
                <Alert severity="error" sx={{ '& .MuiAlert-icon': { display: 'none' } }}>
                  <Typography variant="body2" fontWeight={600}>{selected.message}</Typography>
                </Alert>

                {/* Stack trace */}
                {selected.stack && (
                  <Box>
                    <Typography variant="caption" color="text.secondary" mb={0.5} display="block">
                      Stack trace
                    </Typography>
                    <Box
                      component="pre"
                      sx={{
                        fontSize: 11,
                        fontFamily: 'monospace',
                        background: '#0f172a',
                        color: '#e2e8f0',
                        p: 2,
                        borderRadius: 1,
                        overflow: 'auto',
                        maxHeight: 300,
                        whiteSpace: 'pre-wrap',
                        wordBreak: 'break-all',
                      }}
                    >
                      {selected.stack}
                    </Box>
                  </Box>
                )}

                {/* Request body */}
                {!!selected.requestBody && (
                  <Box>
                    <Typography variant="caption" color="text.secondary" mb={0.5} display="block">
                      Payload requête (anonymisé)
                    </Typography>
                    <Box
                      component="pre"
                      sx={{
                        fontSize: 11, fontFamily: 'monospace',
                        background: '#f8f9fb', p: 2, borderRadius: 1,
                        overflow: 'auto', maxHeight: 150,
                      }}
                    >
                      {JSON.stringify(selected.requestBody, null, 2)}
                    </Box>
                  </Box>
                )}

                {/* Notes de résolution */}
                {!selected.resolved && (
                  <TextField
                    label="Notes de résolution (optionnel)"
                    multiline
                    rows={2}
                    size="small"
                    value={resolveNotes}
                    onChange={(e) => setResolveNotes(e.target.value)}
                    placeholder="Décrivez ce qui a été corrigé..."
                  />
                )}
              </Stack>
            </DialogContent>
            <DialogActions>
              <Button onClick={() => { setSelected(null); setResolveNotes(''); }}>
                Fermer
              </Button>
              {!selected.resolved && (
                <Button
                  variant="contained"
                  color="success"
                  startIcon={resolveMut.isPending ? <CircularProgress size={14} /> : <CheckCircle size={16} />}
                  disabled={resolveMut.isPending}
                  onClick={() => resolveMut.mutate({ id: selected.id, notes: resolveNotes })}
                >
                  Marquer comme résolu
                </Button>
              )}
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
