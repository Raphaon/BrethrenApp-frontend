'use client';

import { useState, useEffect } from 'react';
import { Box, Typography, Checkbox, FormControlLabel, Divider, Button, CircularProgress, Chip } from '@mui/material';
import { useRole } from '../hooks/useRole';
import { useSyncRolePermissions } from '../hooks/useSyncRolePermissions';
import { usePermissions } from '@/features/permissions/hooks/usePermissions';
import { usePermissionModules } from '@/features/permissions/hooks/usePermissionModules';
import { PermissionGuard } from '@/lib/permissions/PermissionGuard';
import { Save } from 'lucide-react';

interface Props { roleId: string }

export function RolePermissionsEditor({ roleId }: Props) {
  const { data: roleData } = useRole(roleId);
  const { data: permsData } = usePermissions();
  const { data: modulesData } = usePermissionModules();
  const sync = useSyncRolePermissions(roleId);

  const [selected, setSelected] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (roleData?.data.permissions) {
      setSelected(new Set(roleData.data.permissions.map((p) => p.id)));
    }
  }, [roleData]);

  const modules = modulesData?.data ?? [];
  const allPerms = permsData?.data ?? [];

  const toggle = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const toggleModule = (module: string) => {
    const modulePerms = allPerms.filter((p) => p.module === module).map((p) => p.id);
    const allSelected = modulePerms.every((id) => selected.has(id));
    setSelected((prev) => {
      const next = new Set(prev);
      if (allSelected) { modulePerms.forEach((id) => next.delete(id)); }
      else { modulePerms.forEach((id) => next.add(id)); }
      return next;
    });
  };

  const handleSave = () => sync.mutate([...selected]);

  const allIds = allPerms.map((p) => p.id);
  const allSelected = allIds.length > 0 && allIds.every((id) => selected.has(id));
  const toggleAll = () => {
    if (allSelected) { setSelected(new Set()); }
    else { setSelected(new Set(allIds)); }
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Box display="flex" alignItems="center" gap={1}>
          <Typography variant="subtitle2">
            {selected.size} permission{selected.size !== 1 ? 's' : ''} sélectionnée{selected.size !== 1 ? 's' : ''}
          </Typography>
          <Button size="small" variant="outlined" onClick={toggleAll} sx={{ ml: 1, fontSize: 11 }}>
            {allSelected ? 'Tout désélectionner' : 'Tout sélectionner'}
          </Button>
        </Box>
        <PermissionGuard require="ROLES_WRITE">
          <Button variant="contained" size="small" startIcon={sync.isPending ? <CircularProgress size={14} /> : <Save size={14} />} onClick={handleSave} disabled={sync.isPending}>
            Sauvegarder
          </Button>
        </PermissionGuard>
      </Box>
      {modules.map((module: string) => {
        const modulePerms = allPerms.filter((p) => p.module === module);
        const allSelected = modulePerms.every((p) => selected.has(p.id));
        const someSelected = modulePerms.some((p) => selected.has(p.id));
        return (
          <Box key={module} mb={2}>
            <Box display="flex" alignItems="center" gap={1}>
              <Checkbox
                checked={allSelected}
                indeterminate={someSelected && !allSelected}
                onChange={() => toggleModule(module)}
                size="small"
              />
              <Typography variant="subtitle2" sx={{ textTransform: 'uppercase', letterSpacing: 1, fontSize: 11 }}>
                {module}
              </Typography>
              <Chip label={`${modulePerms.filter((p) => selected.has(p.id)).length}/${modulePerms.length}`} size="small" variant="outlined" />
            </Box>
            <Box display="flex" flexWrap="wrap" gap={1} pl={4}>
              {modulePerms.map((perm) => (
                <FormControlLabel
                  key={perm.id}
                  control={<Checkbox checked={selected.has(perm.id)} onChange={() => toggle(perm.id)} size="small" />}
                  label={<Typography variant="caption">{perm.action}</Typography>}
                />
              ))}
            </Box>
            <Divider sx={{ mt: 1 }} />
          </Box>
        );
      })}
    </Box>
  );
}
