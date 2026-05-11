import { Gender, MaritalStatus, MemberStatus, UserStatus } from './enums';

export interface Member {
  id: string;
  matricule: string;
  firstName: string;
  lastName: string;
  gender: Gender;
  status: MemberStatus;
  assemblyId: string;
  assembly: { id: string; name: string; district: { id: string; name: string; region: { id: string; name: string } } };
  preachingPointId?: string | null;
  preachingPoint?: { id: string; name: string } | null;
  phone?: string | null;
  email?: string | null;
  address?: string | null;
  birthDate?: string | null;
  birthPlace?: string | null;
  photo?: string | null;
  maritalStatus?: MaritalStatus | null;
  profession?: string | null;
  salvationDate?: string | null;
  baptismDate?: string | null;
  memberSince?: string | null;
  emergencyContact?: string | null;
  notes?: string | null;
  user?: { id: string; email: string; status: UserStatus } | null;
  ministryMembers?: MemberMinistryEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface MemberMinistryEntry {
  id: string;
  ministry?: { id: string; name: string } | null;
  role: string;
  status: string;
  joinedAt: string;
  leftAt?: string | null;
}

export interface MemberTransferEntry {
  id?: string;
  createdAt: string;
  fromAssembly?: { name: string } | null;
  toAssembly?: { name: string } | null;
  status: string;
}

export interface MemberMinistryHistoryEntry {
  joinedAt: string;
  ministry?: { name: string } | null;
  role: string;
  leftAt?: string | null;
}

export interface MemberHistory {
  member: Member;
  transfers: MemberTransferEntry[];
  ministryHistory: MemberMinistryHistoryEntry[];
  assignments: unknown[];
}

export interface CreateMemberDto {
  firstName: string;
  lastName: string;
  gender: Gender;
  assemblyId: string;
  preachingPointId?: string | null;
  phone?: string;
  email?: string;
  address?: string;
  photo?: string | null;
  birthDate?: string | null;
  birthPlace?: string;
  salvationDate?: string | null;
  baptismDate?: string | null;
  memberSince?: string | null;
  maritalStatus?: MaritalStatus;
  profession?: string;
  emergencyContact?: string;
  notes?: string;
  status?: MemberStatus;
}

export type UpdateMemberDto = Omit<Partial<CreateMemberDto>, 'assemblyId'>;

export interface MembersFilter {
  search?: string;
  assemblyId?: string;
  districtId?: string;
  regionId?: string;
  ministryId?: string;
  gender?: Gender;
  status?: MemberStatus;
  maritalStatus?: MaritalStatus;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}
