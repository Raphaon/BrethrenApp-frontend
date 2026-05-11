import { create } from 'zustand';
import { AuthUser } from '@/types/auth.types';

export interface TerritorialScope {
  regionIds: string[];
  districtIds: string[];
  assemblyIds: string[];
  ministryIds: string[];
  isNational: boolean;
}

const NATIONAL_ROLES = ['super_admin', 'national_admin', 'tenant_owner', 'tenant_admin'];

type AnyRole = {
  role?: { name?: string; permissions?: { name: string }[]; rolePermissions?: { permission: { name: string } }[] };
  name?: string;
  assemblyId?: string | null;
  districtId?: string | null;
  regionId?: string | null;
  ministryId?: string | null;
};

function extractPermissions(user: AuthUser): string[] {
  const roles = user.roles as AnyRole[];
  const perms = roles.flatMap((ur) => {
    // getMe returns rolePermissions nested; login returns flat permissions array
    const fromRolePerms = (ur.role?.rolePermissions ?? []).map((rp) => rp.permission.name);
    const fromPerms = (ur.role?.permissions ?? []).map((p) => p.name);
    return fromRolePerms.length ? fromRolePerms : fromPerms;
  });
  return [...new Set(perms)];
}

function extractScope(user: AuthUser): TerritorialScope {
  const roles = user.roles as AnyRole[];
  return {
    isNational: roles.some((ur) => NATIONAL_ROLES.includes(ur.role?.name ?? ur.name ?? '')),
    assemblyIds: roles.filter((ur) => ur.assemblyId).map((ur) => ur.assemblyId!),
    districtIds: roles.filter((ur) => ur.districtId).map((ur) => ur.districtId!),
    regionIds: roles.filter((ur) => ur.regionId).map((ur) => ur.regionId!),
    ministryIds: roles.filter((ur) => ur.ministryId).map((ur) => ur.ministryId!),
  };
}

const defaultScope: TerritorialScope = {
  isNational: false,
  regionIds: [],
  districtIds: [],
  assemblyIds: [],
  ministryIds: [],
};

interface AuthState {
  user: AuthUser | null;
  accessToken: string | null;
  permissions: string[];
  scope: TerritorialScope;
  isAuthenticated: boolean;
  isInitializing: boolean;

  setAuth: (user: AuthUser, token: string) => void;
  setAccessToken: (token: string) => void;
  clearAuth: () => void;
  setInitializing: (v: boolean) => void;
  hasPermission: (perm: string) => boolean;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: null,
  permissions: [],
  scope: defaultScope,
  isAuthenticated: false,
  isInitializing: true,

  setAuth: (user, token) =>
    set({
      user,
      accessToken: token,
      permissions: extractPermissions(user),
      scope: extractScope(user),
      isAuthenticated: true,
    }),

  setAccessToken: (token) => set({ accessToken: token }),

  clearAuth: () =>
    set({
      user: null,
      accessToken: null,
      permissions: [],
      scope: defaultScope,
      isAuthenticated: false,
    }),

  setInitializing: (v) => set({ isInitializing: v }),

  hasPermission: (perm) => get().scope.isNational || get().permissions.includes(perm),
}));
