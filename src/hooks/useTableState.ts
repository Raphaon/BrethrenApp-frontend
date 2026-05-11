import { useState } from 'react';
import { GridSortModel, GridRowSelectionModel } from '@mui/x-data-grid';

export function useTableState() {
  const [sortModel, setSortModel] = useState<GridSortModel>([]);
  const [selectedRows, setSelectedRows] = useState<GridRowSelectionModel>([]);

  return { sortModel, setSortModel, selectedRows, setSelectedRows };
}
