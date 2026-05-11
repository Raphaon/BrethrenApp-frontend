import { UserStatus } from './enums';

export interface Permission {
  id: string;
  name: string;
  displayName: string;
  module: string;
  action: string;
}

export interface Role {
  id: string;
  name: string;
  displayName: string;
  description?: string | null;
  level: number;
  permissions?: Permission[];
}

export interface UserRole {
  id: string;
  tenantId?: string | null;
  role: Role;
  regionId: string | null;
  districtId: string | null;
  assemblyId: string | null;
  ministryId: string | null;
  expiresAt: string | null;
  assignedBy?: string | null;
  region?: { id: string; name: string } | null;
  district?: { id: string; name: string } | null;
  assembly?: { id: string; name: string } | null;
}

export interface RoleSummary {
  name: string;
  level: number;
}

export interface AuthUser {
  id: string;
  tenantId?: string | null;
  email: string;
  firstName: string;
  lastName: string;
  avatar?: string | null;
  phone?: string | null;
  status: UserStatus;
  lastLoginAt?: string | null;
  tenant?: {
    id: string;
    name: string;
    slug: string;
    status: string;
    plan?: { code: string; name: string } | null;
  } | null;
  roles: Array<UserRole | RoleSummary>;
}

export interface SignupDto {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  organizationName: string;
  assemblyName: string;
  country?: string;
  currency?: string;
  language?: string;
  timezone?: string;
  phone?: string | null;
}

export interface LoginDto {
  email: string;
  password: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

export interface SignupResponse extends LoginResponse {
  expiresIn?: number;
  tenant: {
    id: string;
    name: string;
    slug: string;
    plan?: { code: string; name: string } | null;
  };
  assembly: {
    id: string;
    name: string;
    code: string;
  };
}
