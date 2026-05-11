import { UserStatus } from './enums';
import { UserRole } from './auth.types';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar?: string | null;
  phone?: string | null;
  status: UserStatus;
  memberId?: string | null;
  lastLoginAt?: string | null;
  roles: UserRole[];
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
}

export interface CreateUserDto {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  phone?: string;
  status?: UserStatus;
  memberId?: string;
}

export interface UpdateUserDto {
  email?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  avatar?: string | null;
  status?: UserStatus;
}

export interface AssignRoleDto {
  roleId: string;
  regionId?: string;
  districtId?: string;
  assemblyId?: string;
  ministryId?: string;
  expiresAt?: string;
}

export interface UsersFilter {
  search?: string;
  status?: UserStatus;
  roleId?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}
