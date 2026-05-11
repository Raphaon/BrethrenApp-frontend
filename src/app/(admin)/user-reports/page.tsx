'use client';

import React, { useState } from 'react';
import {
  Box, Typography, Chip, Stack, TextField, MenuItem,
  Button, Dialog, DialogTitle, DialogContent, DialogActions,
  IconButton, Tooltip, Paper, Grid, CircularProgress, Alert,
} from '@mui/material';
import { DataGrid, GridColDef, GridRenderCellParams } from '@mui/x-data-grid';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import RefreshIcon from '@mui/icons-material/Refresh';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CancelIcon from '@mui/icons-material/Cancel';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import BugReportIcon from '@mui/icons-material/BugReport';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import { ApiPaginatedResponse, ApiResponse } from '@/types/api.types';

// ─── Types ───────────────────────────────────────────────────────────────────

type ReportSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
type ReportStatus   = 'OPEN' | 'IN_PROGRESS' | 'RESOLVED' | 'WONT_FIX';

interface UserReport {
  id: string;
  appModule: string;
  appAction: string;
  pageUrl: string | null;
  expectedBehavior: string;
  actualBehavior: string;
  additionalInfo: string | null;
  screenshotUrl: string | null;
  severity: ReportSeverity;
  status: ReportStatus;
  resolvedAt: string | null;
  resolutionNotes: string | null;
  createdAt: string;
  user: { id: string; firstName: string; lastName: string; email: string };
}

interface ReportStats {
  total: number;
  open: number;
  last24h: number;
  last7d: number;
  bySeverity: { severity: ReportSeverity; label: string; count: number }[];
  topModules: { module: string; count: number }[];
}

// ─── Config affichage ────────────────────────────────────────────────────────

const SEVERITY_CONFIG: Record<ReportSeverity, { label: string; color: 'default' | 'info' | 'warning' | 'error' }> = {
  LOW:      { label: 'Mineur',    color: 'default' },
  MEDIUM:   { label: 'Modéré',   color: 'info' },
  HIGH:     { label: 'Important', color: 'warning' },
  CRITICAL: { label: 'Bloquant', color: 'error' },
};

const STATUS_CONFIG: Record<ReportStatus, { label: string; color: 'default' | 'info' | 'success' | 'error'; icon: React.ReactNode }> = {
  OPEN:        { label: 'Ouvert',      color: 'error',   icon: <BugReportIcon sx={{ fontSize: 14 }} /> },
  IN_PROGRESS: { label: 'En cours',   color: 'info',    icon: <HourglassEmptyIcon sx={{ fontSize: 14 }} /> },
  RESOLVED:    { label: 'Résolu',     color: 'success', icon: <CheckCircleIcon sx={{ fontSize: 14 }} /> },
  WONT_FIX:   { label: 'Non corrigé', color: 'default', icon: <CancelIcon sx={{ fontSize: 14 }} /> },
};

const STATUSES: ReportStatus[] = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'WONT_FIX'];

// ─── Hooks ───────────────────────────────────────────────────────────────────

function useUserReports(filters: Record<string, string | number | undefined>) {
  return useQuery({
    queryKey: queryKeys.userReports.list(filters),
    queryFn: () =>
      api.get<ApiPaginatedResponse<UserReport>>(E.userReports.list, { params: filters }).then((r) => r.data),
  });
}

function useUserReportStats() {
  return useQuery({
    queryKey: queryKeys.userReports.stats,
    queryFn: () =>
      api.get<ApiResponse<ReportStats>>(E.userReports.stats).then((r) => r.data.data),
  });
}

function useUpdateReport() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string; status: ReportStatus; resolutionNotes?: string }) =>
      api.patch<ApiResponse<UserReport>>(E.userReports.update(id), data).then((r) => r.data.data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['userReports'] });
    },
  });
}

// ─── Page principale ──────────────────────────────────────────────────────────

export default function UserReportsPage() {
  const qc = useQueryClient();

  // Filtres
  const [statusFilter,   setStatusFilter]   = useState('');
  const [severityFilter, setSeverityFilter] = useState('');
  const [moduleFilter,   setModuleFilter]   = useState('');
  const [search,         setSearch]         = useState('');
  const [page,           setPage]           = useState(0);
  const limit = 20;

  // Détail dialog
  const [selected, setSelected] = useState<UserReport | null>(null);
  const [newStatus, setNewStatus] = useState<ReportStatus>('OPEN');
  const [resNotes,  setResNotes]  = useState('');
  const [detailOpen, setDetailOpen] = useState(false);

  const filters = {
    ...(statusFilter   && { status:    statusFilter }),
    ...(severityFilter && { severity:  severityFilter }),
    ...(moduleFilter   && { appModule: moduleFilter }),
    ...(search         && { search }),
    page: page + 1,
    limit,
  };

  const { data, isFetching, refetch } = useUserReports(filters);
  const { data: stats } = useUserReportStats();
  const { mutate: updateReport, isPending: isUpdating } = useUpdateReport();

  const openDetail = (report: UserReport) => {
    setSelected(report);
    setNewStatus(report.status);
    setResNotes(report.resolutionNotes ?? '');
    setDetailOpen(true);
  };

  const handleUpdate = () => {
    if (!selected) return;
    updateReport(
      { id: selected.id, status: newStatus, resolutionNotes: resNotes || undefined },
      { onSuccess: () => setDetailOpen(false) },
    );
  };

  // ─── Colonnes DataGrid ────────────────────────────────────────────────────

  const columns: GridColDef<UserReport>[] = [
    {
      field: 'severity', headerName: 'Gravité', width: 110,
      renderCell: (p: GridRenderCellParams<UserReport>) => {
        const cfg = SEVERITY_CONFIG[p.row.severity];
        return <Chip label={cfg.label} color={cfg.color} size="small" sx={{ fontWeight: 700 }} />;
      },
    },
    {
      field: 'status', headerName: 'Statut', width: 130,
      renderCell: (p: GridRenderCellParams<UserReport>) => {
        const cfg = STATUS_CONFIG[p.row.status];
        return <Chip label={cfg.label} color={cfg.color} size="small" icon={cfg.icon as React.ReactElement | undefined} />;
      },
    },
    { field: 'appModule', headerName: 'Module', width: 140 },
    { field: 'appAction', headerName: 'Action', width: 160 },
    {
      field: 'actualBehavior', headerName: 'Problème constaté', flex: 1, minWidth: 200,
      renderCell: (p: GridRenderCellParams<UserReport>) => (
        <Tooltip title={p.row.actualBehavior}>
          <Typography variant="body2" noWrap>{p.row.actualBehavior}</Typography>
        </Tooltip>
      ),
    },
    {
      field: 'user', headerName: 'Utilisateur', width: 180,
      renderCell: (p: GridRenderCellParams<UserReport>) => (
        <Typography variant="body2" noWrap>
          {p.row.user.firstName} {p.row.user.lastName}
        </Typography>
      ),
    },
    {
      field: 'createdAt', headerName: 'Date', width: 120,
      renderCell: (p: GridRenderCellParams<UserReport>) =>
        new Date(p.row.createdAt).toLocaleDateString('fr-FR'),
    },
    {
      field: 'actions', headerName: '', width: 60, sortable: false,
      renderCell: (p: GridRenderCellParams<UserReport>) => (
        <Tooltip title="Voir le détail">
          <IconButton size="small" onClick={() => openDetail(p.row)}>
            <OpenInNewIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      ),
    },
  ];

  // ─── Render ───────────────────────────────────────────────────────────────

  return (
    <Box p={3}>
      {/* En-tête */}
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={3}>
        <Box>
          <Typography variant="h5" fontWeight={700}>Signalements utilisateurs</Typography>
          <Typography variant="body2" color="text.secondary">
            Retours et bugs remontés par les utilisateurs pendant les tests
          </Typography>
        </Box>
        <Tooltip title="Actualiser">
          <IconButton onClick={() => { refetch(); qc.invalidateQueries({ queryKey: ['userReports'] }); }}>
            <RefreshIcon />
          </IconButton>
        </Tooltip>
      </Stack>

      {/* ─── Stats ────────────────────────────────────────────────────────── */}
      {stats && (
        <Grid container spacing={2} mb={3}>
          {[
            { label: 'Total',        value: stats.total,   color: '#1976d2' },
            { label: 'Ouverts',      value: stats.open,    color: '#dc2626' },
            { label: 'Dernières 24h', value: stats.last24h, color: '#d97706' },
            { label: '7 derniers jours', value: stats.last7d, color: '#7c3aed' },
          ].map((s) => (
            <Grid item xs={6} sm={3} key={s.label}>
              <Paper sx={{ p: 2, textAlign: 'center', borderTop: `3px solid ${s.color}` }}>
                <Typography variant="h4" fontWeight={800} sx={{ color: s.color }}>{s.value}</Typography>
                <Typography variant="caption" color="text.secondary">{s.label}</Typography>
              </Paper>
            </Grid>
          ))}

          {/* Top modules */}
          {stats.topModules.length > 0 && (
            <Grid item xs={12}>
              <Paper sx={{ p: 2 }}>
                <Typography variant="subtitle2" fontWeight={600} mb={1}>Modules les plus signalés</Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {stats.topModules.map((m) => (
                    <Chip
                      key={m.module}
                      label={`${m.module} (${m.count})`}
                      size="small"
                      onClick={() => setModuleFilter(m.module === moduleFilter ? '' : m.module)}
                      color={moduleFilter === m.module ? 'primary' : 'default'}
                    />
                  ))}
                </Stack>
              </Paper>
            </Grid>
          )}
        </Grid>
      )}

      {/* ─── Filtres ─────────────────────────────────────────────────────── */}
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} mb={2}>
        <TextField
          size="small" label="Recherche" value={search}
          onChange={(e) => { setSearch(e.target.value); setPage(0); }}
          placeholder="Module, problème, utilisateur…"
          sx={{ minWidth: 220 }}
        />
        <TextField
          select size="small" label="Statut" value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }}
          sx={{ minWidth: 140 }}
        >
          <MenuItem value="">Tous</MenuItem>
          {STATUSES.map((s) => (
            <MenuItem key={s} value={s}>{STATUS_CONFIG[s].label}</MenuItem>
          ))}
        </TextField>
        <TextField
          select size="small" label="Gravité" value={severityFilter}
          onChange={(e) => { setSeverityFilter(e.target.value); setPage(0); }}
          sx={{ minWidth: 140 }}
        >
          <MenuItem value="">Toutes</MenuItem>
          {(Object.keys(SEVERITY_CONFIG) as ReportSeverity[]).map((s) => (
            <MenuItem key={s} value={s}>{SEVERITY_CONFIG[s].label}</MenuItem>
          ))}
        </TextField>
        {(statusFilter || severityFilter || moduleFilter || search) && (
          <Button size="small" onClick={() => { setStatusFilter(''); setSeverityFilter(''); setModuleFilter(''); setSearch(''); setPage(0); }}>
            Effacer filtres
          </Button>
        )}
      </Stack>

      {/* ─── Tableau ─────────────────────────────────────────────────────── */}
      <Paper sx={{ height: 520 }}>
        <DataGrid
          rows={data?.data ?? []}
          columns={columns}
          loading={isFetching}
          rowCount={data?.pagination.total ?? 0}
          paginationMode="server"
          paginationModel={{ page, pageSize: limit }}
          onPaginationModelChange={(m) => setPage(m.page)}
          pageSizeOptions={[limit]}
          disableRowSelectionOnClick
          onRowClick={(p) => openDetail(p.row as UserReport)}
          sx={{ cursor: 'pointer', '& .MuiDataGrid-row:hover': { bgcolor: 'action.hover' } }}
        />
      </Paper>

      {/* ─── Dialog détail ───────────────────────────────────────────────── */}
      <Dialog open={detailOpen} onClose={() => setDetailOpen(false)} maxWidth="md" fullWidth>
        {selected && (
          <>
            <DialogTitle>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Chip
                  label={SEVERITY_CONFIG[selected.severity].label}
                  color={SEVERITY_CONFIG[selected.severity].color}
                  size="small" sx={{ fontWeight: 700 }}
                />
                <Typography fontWeight={700}>{selected.appModule} — {selected.appAction}</Typography>
              </Stack>
              <Typography variant="caption" color="text.secondary">
                Signalé par {selected.user.firstName} {selected.user.lastName} ({selected.user.email}) le{' '}
                {new Date(selected.createdAt).toLocaleString('fr-FR')}
              </Typography>
            </DialogTitle>

            <DialogContent dividers>
              <Grid container spacing={2}>
                {/* Comportements */}
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" fontWeight={600} color="success.main" gutterBottom>
                    ✅ Comportement attendu
                  </Typography>
                  <Paper variant="outlined" sx={{ p: 1.5, bgcolor: 'success.50', fontSize: 13 }}>
                    {selected.expectedBehavior}
                  </Paper>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <Typography variant="subtitle2" fontWeight={600} color="error.main" gutterBottom>
                    ❌ Comportement constaté
                  </Typography>
                  <Paper variant="outlined" sx={{ p: 1.5, bgcolor: 'error.50', fontSize: 13 }}>
                    {selected.actualBehavior}
                  </Paper>
                </Grid>

                {/* Infos supplémentaires */}
                {selected.additionalInfo && (
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" fontWeight={600} gutterBottom>Informations complémentaires</Typography>
                    <Paper variant="outlined" sx={{ p: 1.5, fontSize: 13 }}>{selected.additionalInfo}</Paper>
                  </Grid>
                )}

                {/* Screenshot */}
                {selected.screenshotUrl && (
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" fontWeight={600} gutterBottom>Capture d'écran</Typography>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selected.screenshotUrl}
                      alt="Screenshot"
                      style={{ maxWidth: '100%', maxHeight: 300, borderRadius: 8, border: '1px solid #e5e7eb', objectFit: 'contain' }}
                    />
                  </Grid>
                )}

                {/* URL */}
                {selected.pageUrl && (
                  <Grid item xs={12}>
                    <Typography variant="subtitle2" fontWeight={600} gutterBottom>Page concernée</Typography>
                    <Typography variant="body2" color="primary" sx={{ wordBreak: 'break-all', fontSize: 12 }}>
                      {selected.pageUrl}
                    </Typography>
                  </Grid>
                )}

                {/* Résolution */}
                <Grid item xs={12}><Box sx={{ borderTop: '1px solid', borderColor: 'divider', pt: 2 }} /></Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    select fullWidth size="small" label="Statut"
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value as ReportStatus)}
                  >
                    {STATUSES.map((s) => (
                      <MenuItem key={s} value={s}>{STATUS_CONFIG[s].label}</MenuItem>
                    ))}
                  </TextField>
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth multiline rows={3} size="small"
                    label="Notes de résolution"
                    placeholder="Décrire comment le problème a été résolu, ou pourquoi il ne sera pas corrigé…"
                    value={resNotes}
                    onChange={(e) => setResNotes(e.target.value)}
                  />
                </Grid>

                {selected.resolvedAt && (
                  <Grid item xs={12}>
                    <Alert severity="success" sx={{ py: 0.5 }}>
                      Résolu le {new Date(selected.resolvedAt).toLocaleString('fr-FR')}
                    </Alert>
                  </Grid>
                )}
              </Grid>
            </DialogContent>

            <DialogActions>
              <Button onClick={() => setDetailOpen(false)}>Fermer</Button>
              <Button
                variant="contained"
                onClick={handleUpdate}
                disabled={isUpdating || newStatus === selected.status && resNotes === (selected.resolutionNotes ?? '')}
                startIcon={isUpdating ? <CircularProgress size={16} /> : null}
              >
                Enregistrer
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>
    </Box>
  );
}
