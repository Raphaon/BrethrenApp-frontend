import { useAuthStore } from '@/store/authStore';

const PERMISSION_ALIASES: Record<string, string | string[]> = {
  USERS_WRITE: 'users:write',
  ROLES_WRITE: 'roles:write',
  REGIONS_WRITE: 'regions:write',
  DISTRICTS_WRITE: 'districts:write',
  ASSEMBLIES_WRITE: 'assemblies:write',
  PREACHING_POINTS_WRITE: 'preaching_points:write',
  GEOGRAPHY_WRITE: ['regions:write', 'districts:write', 'assemblies:write', 'preaching_points:write'],
  MEMBERS_WRITE: 'members:write',
  MEMBERS_DELETE: 'members:delete',
  PASTORS_WRITE: 'pastors:write',
  ASSIGNMENTS_WRITE: 'assignments:write',
  MINISTRIES_WRITE: 'ministries:write',
  ANNOUNCEMENTS_WRITE: 'announcements:write',
  ANNOUNCEMENTS_PUBLISH: 'announcements:publish',
  CIRCULARS_WRITE: 'circulars:write',
  CIRCULARS_PUBLISH: 'circulars:publish',
  EVENTS_WRITE: 'events:write',
  EVENTS_PUBLISH: 'events:publish',
  TRANSFERS_REQUEST: 'transfers:request',
  TERRITORY_ACCOUNTS_WRITE: 'territory_accounts:write',
  SHOP_WRITE: 'shop:write',
};

export function usePermissions() {
  const { scope, hasPermission } = useAuthStore();
  const can = (permission: string) => {
    const resolved = PERMISSION_ALIASES[permission] ?? permission;
    return Array.isArray(resolved)
      ? resolved.some((item) => hasPermission(item))
      : hasPermission(resolved);
  };

  return {
    can,
    canAny: (perms: string[]) => perms.some(can),
    canAll: (perms: string[]) => perms.every(can),
    scope,
    isNational: scope.isNational,
  };
}
