'use client';

import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Box, Chip, Collapse, Divider, IconButton, List, ListItem,
  ListItemText, Stack, Table, TableBody, TableCell, TableHead,
  TableRow, Typography,
} from '@mui/material';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { DataGrid, GridColDef } from '@mui/x-data-grid';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { ErrorState } from '@/components/ui/ErrorState';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { queryKeys } from '@/lib/api/queryKeys';
import type { ConsolidationJourneyTemplate } from '@/types/soul.types';

function TemplateRow({ template }: { template: ConsolidationJourneyTemplate }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <>
      <TableRow hover sx={{ '& > *': { borderBottom: 'unset' } }}>
        <TableCell padding="checkbox">
          <IconButton size="small" onClick={() => setExpanded(!expanded)}>
            {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </IconButton>
        </TableCell>
        <TableCell>
          <Typography variant="body2" fontWeight={600}>{template.name}</Typography>
          {template.description && (
            <Typography variant="caption" color="text.secondary">{template.description}</Typography>
          )}
        </TableCell>
        <TableCell>{template.durationDays}j</TableCell>
        <TableCell>
          {template.isDefault && <Chip label="Par défaut" size="small" color="primary" />}
        </TableCell>
        <TableCell>
          <Chip
            label={template.isActive ? 'Actif' : 'Inactif'}
            size="small"
            color={template.isActive ? 'success' : 'default'}
          />
        </TableCell>
        <TableCell align="right">{template.steps?.length ?? 0} étapes</TableCell>
        <TableCell align="right">{template._count?.journeys ?? 0} parcours</TableCell>
      </TableRow>
      <TableRow>
        <TableCell colSpan={7} sx={{ py: 0 }}>
          <Collapse in={expanded} timeout="auto" unmountOnExit>
            <Box py={1} px={2}>
              <Typography variant="subtitle2" fontWeight={600} mb={1}>
                Étapes du parcours
              </Typography>
              {template.steps?.length === 0 ? (
                <Typography variant="body2" color="text.secondary">Aucune étape définie.</Typography>
              ) : (
                <List dense disablePadding>
                  {template.steps?.map((step) => (
                    <ListItem key={step.id} disablePadding sx={{ py: 0.5 }}>
                      <ListItemText
                        primary={
                          <Stack direction="row" spacing={1} alignItems="center">
                            <Typography variant="body2" fontWeight={500}>
                              {step.order}. {step.title}
                            </Typography>
                            <Chip label={step.stepType} size="small" variant="outlined" />
                            {step.isRequired && <Chip label="Requis" size="small" color="warning" />}
                          </Stack>
                        }
                        secondary={`À faire après ${step.dueAfterDays} jour(s)`}
                      />
                    </ListItem>
                  ))}
                </List>
              )}
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>
    </>
  );
}

export default function ConsolidationJourneysPage() {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.consolidationJourneys.templates(),
    queryFn: () => api.get<{ data: ConsolidationJourneyTemplate[] }>(E.consolidationJourneys.templates).then((r) => r.data.data),
  });

  const templates: ConsolidationJourneyTemplate[] = data ?? [];

  return (
    <>
      <PageHeader
        title="Parcours de consolidation"
        subtitle="Modèles de parcours de consolidation des âmes"
      />

      <SectionCard title="Modèles de parcours" noPadding>
        {isLoading ? (
          <Box p={2}><TableSkeleton rows={4} columns={6} /></Box>
        ) : isError ? (
          <ErrorState onRetry={refetch} />
        ) : templates.length === 0 ? (
          <EmptyState title="Aucun modèle" description="Aucun modèle de parcours configuré." />
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox" />
                <TableCell>Nom</TableCell>
                <TableCell>Durée</TableCell>
                <TableCell>Badge</TableCell>
                <TableCell>Statut</TableCell>
                <TableCell align="right">Étapes</TableCell>
                <TableCell align="right">Parcours</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {templates.map((t) => (
                <TemplateRow key={t.id} template={t} />
              ))}
            </TableBody>
          </Table>
        )}
      </SectionCard>
    </>
  );
}
