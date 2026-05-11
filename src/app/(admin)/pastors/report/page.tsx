'use client';

import { useState } from 'react';
import {
  Box, Typography, Chip, CircularProgress, Accordion, AccordionSummary, AccordionDetails,
  Table, TableBody, TableCell, TableHead, TableRow, Paper, Button, IconButton, Tooltip,
} from '@mui/material';
import { ChevronDown, Printer, ExternalLink } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { ErrorState } from '@/components/ui/ErrorState';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api/client';
import E from '@/lib/api/endpoints';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { useRouter } from 'next/navigation';

interface PastorSummary {
  id: string;
  title?: string | null;
  member: { firstName: string; lastName: string; matricule: string };
  assembly?: { name: string } | null;
  ordainedAt?: string | null;
  status: string;
  yearsService?: number | null;
  yearsRemaining?: number | null;
  retirementDate?: string | null;
}

interface AssemblySummary {
  id: string;
  name: string;
  pastors: PastorSummary[];
}

interface DistrictSummary {
  id: string;
  name: string;
  assemblies: AssemblySummary[];
}

interface RegionReport {
  id: string;
  name: string;
  code?: string | null;
  totalPastors: number;
  districts: DistrictSummary[];
}

function fmt(d?: string | null) {
  if (!d) return '—';
  return format(new Date(d), 'dd/MM/yyyy', { locale: fr });
}

export default function PastorsReportPage() {
  const router = useRouter();
  const [expanded, setExpanded] = useState<string | false>(false);

  const { data: regions, isLoading, isError, refetch } = useQuery<RegionReport[]>({
    queryKey: ['pastors', 'report', 'by-region'],
    queryFn: async () => {
      const r = await api.get(E.pastors.reportByRegion);
      const body = r.data as { data?: RegionReport[] } | RegionReport[];
      return (Array.isArray(body) ? body : (body as { data?: RegionReport[] })?.data ?? []) as RegionReport[];
    },
  });

  const safeRegions = Array.isArray(regions) ? regions : [];
  const totalPastors = safeRegions.reduce((sum, r) => sum + r.totalPastors, 0);

  if (isLoading) return <Box display="flex" justifyContent="center" py={8}><CircularProgress /></Box>;
  if (isError) return <ErrorState onRetry={refetch} />;

  return (
    <>
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: white; }
          .MuiAccordion-root { box-shadow: none !important; border: 1px solid #ddd; page-break-inside: avoid; }
          .MuiAccordionDetails-root { display: block !important; }
        }
      `}</style>

      <Box className="no-print">
        <PageHeader
          title="Rapport des pasteurs par région"
          subtitle={`Total : ${totalPastors} pasteur${totalPastors > 1 ? 's' : ''}`}
          actions={
            <Tooltip title="Imprimer le rapport">
              <IconButton onClick={() => window.print()}><Printer size={18} /></IconButton>
            </Tooltip>
          }
        />
      </Box>

      <Box className="print-page">
        <Box display="flex" gap={1} mb={2} flexWrap="wrap" className="no-print">
          {safeRegions.map((r) => (
            <Chip key={r.id} label={`${r.name} (${r.totalPastors})`} size="small" color="primary" variant="outlined" />
          ))}
        </Box>

        {safeRegions.map((region) => (
          <Accordion
            key={region.id}
            expanded={expanded === region.id}
            onChange={(_, isExp) => setExpanded(isExp ? region.id : false)}
            sx={{ mb: 1 }}
          >
            <AccordionSummary expandIcon={<ChevronDown size={18} />}>
              <Box display="flex" alignItems="center" gap={2} width="100%">
                <Typography fontWeight={700} flex={1}>
                  {region.name} {region.code && `(${region.code})`}
                </Typography>
                <Chip size="small" label={`${region.totalPastors} pasteur${region.totalPastors > 1 ? 's' : ''}`} />
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              {region.districts.map((district) => (
                <Box key={district.id} mb={3}>
                  <Typography variant="subtitle1" fontWeight={600} color="primary.main" gutterBottom>
                    District : {district.name} ({district.assemblies.reduce((s, a) => s + a.pastors.length, 0)})
                  </Typography>
                  {district.assemblies.map((assembly) => (
                    <Box key={assembly.id} mb={2}>
                      <Typography variant="subtitle2" fontWeight={600} mb={1}>
                        {assembly.name}
                      </Typography>
                      {assembly.pastors.length === 0 ? (
                        <Typography variant="body2" color="text.secondary" pl={1}>Aucun pasteur affecté</Typography>
                      ) : (
                        <Paper variant="outlined" sx={{ overflow: 'hidden' }}>
                          <Table size="small">
                            <TableHead>
                              <TableRow>
                                <TableCell>Pasteur</TableCell>
                                <TableCell>Matricule</TableCell>
                                <TableCell>Ordination</TableCell>
                                <TableCell>Ans service</TableCell>
                                <TableCell>Retraite</TableCell>
                                <TableCell>Statut</TableCell>
                                <TableCell className="no-print" />
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {assembly.pastors.map((p) => (
                                <TableRow key={p.id} hover>
                                  <TableCell>
                                    {p.title ? `${p.title} ` : ''}{p.member.firstName} {p.member.lastName}
                                  </TableCell>
                                  <TableCell>{p.member.matricule}</TableCell>
                                  <TableCell>{fmt(p.ordainedAt)}</TableCell>
                                  <TableCell>{p.yearsService != null ? `${p.yearsService} ans` : '—'}</TableCell>
                                  <TableCell>{fmt(p.retirementDate)}</TableCell>
                                  <TableCell><StatusBadge status={p.status} /></TableCell>
                                  <TableCell className="no-print" sx={{ p: 0 }}>
                                    <Tooltip title="Voir la fiche">
                                      <IconButton size="small" onClick={() => router.push(`/pastors/${p.id}`)}>
                                        <ExternalLink size={14} />
                                      </IconButton>
                                    </Tooltip>
                                  </TableCell>
                                </TableRow>
                              ))}
                            </TableBody>
                          </Table>
                        </Paper>
                      )}
                    </Box>
                  ))}
                </Box>
              ))}
            </AccordionDetails>
          </Accordion>
        ))}
      </Box>
    </>
  );
}
