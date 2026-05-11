'use client';

import { useState } from 'react';
import { Box, Tabs, Tab, Button } from '@mui/material';
import { Plus } from 'lucide-react';
import { useEvents } from '@/features/events/hooks/useEvents';
import { useDeleteEvent } from '@/features/events/hooks/useDeleteEvent';
import { usePublishEvent } from '@/features/events/hooks/usePublishEvent';
import { EventsCalendar } from '@/features/events/components/EventsCalendar';
import { EventForm } from '@/features/events/components/EventForm';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { Eye, Globe, Trash2 } from 'lucide-react';
import { PageHeader } from '@/components/ui/PageHeader';
import { SectionCard } from '@/components/ui/SectionCard';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { FormDrawer } from '@/components/forms/FormDrawer';
import { TableSkeleton } from '@/components/ui/TableSkeleton';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { useConfirm } from '@/hooks/useConfirm';
import { EventStatus } from '@/types/enums';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

export default function EventsPage() {
  const router = useRouter();
  const [view, setView] = useState(0);
  const [page, setPage] = useState(0);
  const [createOpen, setCreateOpen] = useState(false);
  const [defaultStartDate, setDefaultStartDate] = useState<string | undefined>();
  const { data, isLoading } = useEvents({ page: page + 1 });
  const publish = usePublishEvent();
  const deleteEvent = useDeleteEvent();
  const { confirmState, confirm, handleClose, handleConfirm } = useConfirm();

  const openCreate = (dateStr?: string) => {
    if (dateStr) {
      // dateClick returns "YYYY-MM-DD" in month view, "YYYY-MM-DDTHH:mm:ss" in time views
      const formatted = dateStr.length === 10 ? `${dateStr}T09:00` : dateStr.slice(0, 16);
      setDefaultStartDate(formatted);
    } else {
      setDefaultStartDate(undefined);
    }
    setCreateOpen(true);
  };

  const columns: GridColDef[] = [
    { field: 'title', headerName: 'Titre', flex: 1 },
    { field: 'level', headerName: 'Niveau', width: 120 },
    { field: 'status', headerName: 'Statut', width: 130, renderCell: ({ value }) => <StatusBadge status={value as string} /> },
    { field: 'startDate', headerName: 'Début', width: 150, renderCell: ({ value }) => format(new Date(value as string), 'dd/MM/yyyy HH:mm', { locale: fr }) },
    {
      field: 'actions', type: 'actions', width: 100,
      getActions: ({ row }) => [
        <GridActionsCellItem key="view" icon={<Eye size={16} />} label="Voir" onClick={() => router.push(`/events/${row.id as string}`)} />,
        ...(row.status === EventStatus.DRAFT ? [<GridActionsCellItem key="publish" icon={<Globe size={16} />} label="Publier" onClick={() => publish.mutate(row.id as string)} showInMenu />] : []),
        <GridActionsCellItem key="cancel" icon={<Trash2 size={16} />} label="Annuler l'événement" onClick={() => confirm({ title: "Annuler l'événement ?", message: "L'événement sera annulé et ne sera plus visible.", danger: true, confirmLabel: "Annuler l'événement", onConfirm: () => deleteEvent.mutate(row.id as string) })} showInMenu />,
      ],
    },
  ];

  return (
    <>
      <PageHeader
        title="Événements"
        subtitle="Gestion des événements de la Mission"
        actions={
          <PermissionGuard require="EVENTS_WRITE">
            <Button variant="contained" startIcon={<Plus size={16} />} onClick={() => openCreate()}>
              Créer un événement
            </Button>
          </PermissionGuard>
        }
      />
      <SectionCard title="" noPadding>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', px: 2 }}>
          <Tabs value={view} onChange={(_, v) => setView(v as number)}>
            <Tab label="Liste" />
            <Tab label="Calendrier" />
          </Tabs>
        </Box>

        {view === 0 ? (
          isLoading ? <TableSkeleton /> : (
            <DataGrid
              rows={data?.data ?? []}
              columns={columns}
              rowCount={data?.pagination.total ?? 0}
              paginationMode="server"
              paginationModel={{ page, pageSize: 25 }}
              onPaginationModelChange={({ page: p }) => setPage(p)}
              pageSizeOptions={[25]}
              autoHeight
              disableRowSelectionOnClick
              sx={{ border: 'none' }}
            />
          )
        ) : (
          <Box sx={{ p: 2 }}>
            <EventsCalendar
              events={data?.data ?? []}
              onEventClick={(id) => router.push(`/events/${id}`)}
              onDateClick={(dateStr) => openCreate(dateStr)}
            />
          </Box>
        )}
      </SectionCard>

      <ConfirmDialog {...confirmState} onClose={handleClose} onConfirm={handleConfirm} />

      <FormDrawer
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Créer un événement"
      >
        <EventForm
          key={defaultStartDate ?? 'new'}
          defaultStartDate={defaultStartDate}
          onSuccess={() => setCreateOpen(false)}
          onCancel={() => setCreateOpen(false)}
        />
      </FormDrawer>
    </>
  );
}
